// Standard fields that columns get mapped to
export const STANDARD_FIELDS = [
  'order_id', 'product_id', 'customer_name', 'phone',
  'country', 'amount', 'payment_mode', 'date', 'email', 'status'
];

// Parse raw CSV text into headers + row objects
export function parseCSV(text) {
  const lines = text.trim().split('\n');
  const headers = lines[0].split(',').map((h) => h.trim().replace(/"/g, ''));
  const rows = lines.slice(1).map((line) => {
    const vals = line.split(',').map((v) => v.trim().replace(/"/g, ''));
    const obj = {};
    headers.forEach((h, i) => {
      obj[h] = vals[i] || '';
    });
    return obj;
  });
  return { headers, rows };
}

// Validate a single row against config rules
export function validateRow(row, columnMapping, headers, config, rowNum) {
  const errors = [];
  const mappedRow = {};
  headers.forEach((h) => {
    mappedRow[columnMapping[h] || h] = row[h];
  });

  // Null / empty checks
  Object.entries(mappedRow).forEach(([key, value]) => {
    if (!value || value === '') errors.push(`${key} is empty`);
  });

  // Phone validation — country-specific digit rules
  const phone = mappedRow['phone'] || '';
  const country = (mappedRow['country'] || '').toLowerCase();
  if (phone) {
    const digits = phone.replace(/\D/g, '');
    if (country.includes('india') || country === 'in') {
      if (digits.length !== config.indiaDigits) {
        errors.push(`Phone must be ${config.indiaDigits} digits (India)`);
      }
    } else if (country.includes('singapore') || country === 'sg') {
      if (digits.length !== config.sgDigits) {
        errors.push(`Phone must be ${config.sgDigits} digits (Singapore)`);
      }
    } else if (digits.length < 7 || digits.length > 15) {
      errors.push('Phone length out of range (7-15 digits)');
    }
  }

  // Date format validation
  const dateVal = mappedRow['date'] || '';
  if (dateVal) {
    const formatPatterns = {
      'DD-MM-YYYY': /^\d{2}-\d{2}-\d{4}$/,
      'YYYY-MM-DD': /^\d{4}-\d{2}-\d{2}$/,
      'MM/DD/YYYY': /^\d{2}\/\d{2}\/\d{4}$/,
      'DD/MM/YYYY': /^\d{2}\/\d{2}\/\d{4}$/,
    };
    const pattern = formatPatterns[config.dateFormat];
    if (pattern && !pattern.test(dateVal)) {
      errors.push(`Date format should be ${config.dateFormat}`);
    }
  }

  // Amount validation
  const amount = mappedRow['amount'];
  if (amount) {
    if (isNaN(parseFloat(amount))) errors.push('Amount is not a valid number');
    else if (parseFloat(amount) < 0) errors.push('Amount is negative');
  }

  // Email format validation
  const email = mappedRow['email'] || '';
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.push('Invalid email format');
  }

  return {
    ...mappedRow,
    _rowNum: rowNum,
    _errors: errors,
    _valid: errors.length === 0,
  };
}

export function validateAllRows(rawRows, columnMapping, headers, config) {
  return rawRows.map((row, idx) =>
    validateRow(row, columnMapping, headers, config, idx + 2)
  );
}

// Split validated rows into chunks
export function chunkRows(rows, chunkSize) {
  const chunks = [];
  for (let i = 0; i < rows.length; i += chunkSize) {
    chunks.push(rows.slice(i, i + chunkSize));
  }
  return chunks;
}

// Convert rows back into a downloadable CSV string
export function rowsToCSV(rows, columns) {
  const header = columns.join(',');
  const body = rows.map((r) => columns.map((c) => r[c] || '').join(',')).join('\n');
  return `${header}\n${body}`;
}

export function downloadCSV(csvText, filename) {
  const blob = new Blob([csvText], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export const SAMPLE_CSV = `order_id,product_id,customer_name,phone,country,amount,payment_mode,date,email
ORD001,PRD01,Priya Sharma,9876543210,India,1500.00,UPI,15-01-2024,priya@gmail.com
ORD002,PRD02,Ravi Kumar,,India,200.00,Cash,2024-01-16,ravi@yahoo.com
ORD003,PRD01,Li Wei,91234567,Singapore,890.50,Card,18/01/2024,liwei@gmail.com
ORD004,PRD03,Anita Patel,9812345678,India,-50.00,UPI,19-01-2024,anitapatel.com
ORD005,PRD02,Jason Tan,87654321,Singapore,2200.00,Card,20-01-2024,jason@sg.com
ORD006,PRD01,Meera Nair,7012345678,India,450.00,UPI,21-01-2024,meera@gmail.com
ORD007,,Sanjay Rao,9923456781,India,1100.00,Cash,,sanjay@gmail.com
ORD008,PRD04,Priya Sharma,9876543210,India,3000.00,UPI,23-01-2024,priya@gmail.com`;
