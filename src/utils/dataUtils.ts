import * as XLSX from 'xlsx'

// Types for new data
export interface NewData {
  date: string
  focused: number
  nifty50: number
}

export interface TrailingReturns {
  name: string
  ytd: number
  '1d': number
  '1w': number
  '1m': number
  '3m': number
  '6m': number
  '1y': number
  '3y': number
  si: number
  dd: number
  maxdd: number
}

export interface DrawdownData {
  date: string
  drawdown: number
}

// Load Excel data 
export async function loadExcelData(filePath: string): Promise<NewData[]> {
  try {
    const response = await fetch(filePath)
    const arrayBuffer = await response.arrayBuffer()
    const workbook = XLSX.read(arrayBuffer, { type: 'array' })
    const worksheetName = workbook.SheetNames[0]
    const worksheet = workbook.Sheets[worksheetName]

    const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 })
    if (jsonData.length < 2) return []

    const headers = jsonData[0] as string[]
    const dateIndex = headers.findIndex(h => /date/i.test(h))       // NAV Date
    const navIndex = headers.findIndex(h => /nav/i.test(h))         // NAV (Rs)

    const newData: NewData[] = []

    for (let i = 1; i < jsonData.length; i++) {
      const row = jsonData[i] as any[]
      if (!row) continue

      let dateValue = row[dateIndex]
      let focused = parseFloat(row[navIndex]) || 0
      let nifty50 = 0  // default if benchmark not available

      let dateString = ''
      if (dateValue instanceof Date) dateString = dateValue.toISOString().split('T')[0]
      else if (typeof dateValue === 'number') dateString = new Date((dateValue - 25569) * 86400 * 1000).toISOString().split('T')[0]
      else if (typeof dateValue === 'string') dateString = dateValue

      if (dateString) newData.push({ date: dateString, focused, nifty50 })
    }

    return newData.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
  } catch (error) {
    console.error('Error loading Excel file:', error)
    return []
  }
}

// Fallback: Load CSV data (if needed)
export async function loadCSVData(filePath: string): Promise<NewData[]> {
  try {
    const response = await fetch(filePath)
    const csvText = await response.text()
    return parseCSVData(csvText)
  } catch (error) {
    console.error('Error loading CSV file:', error)
    return []
  }
}

export function parseCSVData(csvData: string): NewData[] {
  const lines = csvData.trim().split('\n')
  const dataLines = lines.slice(1).reverse() // Remove header
  
  return dataLines
    .map(line => {
      const values = line.split(',')
      const rawDate = values[0]?.trim()

      
      // Parse date with multiple format support
      const parsedDate = parseFlexibleDate(rawDate)
      console.log(`Parsed date: "${parsedDate}"`)
      if (!parsedDate) {
        console.warn(`Invalid date format: ${rawDate}`)
        return null
      }
      
      const focused = parseFloat(values[1])
      if (isNaN(focused)) {
        console.warn(`Invalid NAV value: ${values[1]}`)
        return null
      }
      
      return {
        date: parsedDate,
        focused,
        nifty50: 0
      }
    })
    .filter((data): data is NewData => data !== null)
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
}

// Flexible date parser
function parseFlexibleDate(dateStr: string): string | null {
  if (!dateStr || dateStr.trim() === '') return null
  
  // Try different date formats
  const formats = [
    // ISO format
    /^\d{4}-\d{2}-\d{2}$/,
    // DD/MM/YYYY or MM/DD/YYYY
    /^\d{1,2}[\/\-]\d{1,2}[\/\-]\d{4}$/,
    // DD-MM-YYYY
    /^\d{1,2}-\d{1,2}-\d{4}$/,
    // Excel serial number (numeric string)
    /^\d+(\.\d+)?$/
  ]
  
  try {
    // Handle Excel serial numbers
    if (/^\d+(\.\d+)?$/.test(dateStr)) {
      const serialNumber = parseFloat(dateStr)
      if (serialNumber > 25569) { // Valid Excel date range
        const date = new Date((serialNumber - 25569) * 86400 * 1000)
        return date.toISOString().split('T')[0]
      }
    }
    
    // Handle DD/MM/YYYY format (common in Indian data)
    if (/^\d{1,2}[\/\-]\d{1,2}[\/\-]\d{4}$/.test(dateStr)) {
      const parts = dateStr.split(/[\/\-]/)
      const day = parseInt(parts[0])
      const month = parseInt(parts[1])
      const year = parseInt(parts[2])
      
      // Validate ranges
      if (day > 31 || month > 12 || year < 1900) return null
      
      // Create date (month is 0-indexed in JavaScript)
      const date = new Date(year, month - 1, day)
      return date.toISOString().split('T')[0]
    }
    
    // Try native Date parsing for other formats
    const date = new Date(dateStr)
    if (!isNaN(date.getTime())) {
      return date.toISOString().split('T')[0]
    }
    
    return null
  } catch (error) {
    console.error(`Error parsing date: ${dateStr}`, error)
    return null
  }
}


// Trailing returns calculation
export function calculateTrailingReturns(newData: NewData[], currentDate: string = new Date().toISOString().split('T')[0]): TrailingReturns[] {
  if (newData.length === 0) return []

  const currentIndex = newData.findIndex(d => d.date === currentDate) || newData.length - 1
  const currentData = newData[currentIndex]

  const calculateReturn = (days: number, field: 'focused' | 'nifty50' = 'focused') => {
    const pastIndex = Math.max(0, currentIndex - days)
    const pastData = newData[pastIndex]
    return ((currentData[field] - pastData[field]) / pastData[field]) * 100
  }

  const focusedReturns: TrailingReturns = {
    name: 'Focused',
    ytd: calculateYTDReturn(newData, currentDate),
    '1d': calculateReturn(1),
    '1w': calculateReturn(7),
    '1m': calculateReturn(30),
    '3m': calculateReturn(90),
    '6m': calculateReturn(180),
    '1y': calculateReturn(365),
    '3y': calculateReturn(1095),
    si: calculateSinceInception(newData, currentIndex),
    dd: calculateCurrentDrawdown(newData, currentIndex),
    maxdd: calculateMaxDrawdown(newData, currentIndex)
  }

  const nifty50Returns: TrailingReturns = {
    name: 'NIFTY50',
    ytd: calculateYTDReturn(newData, currentDate, 'nifty50'),
    '1d': calculateReturn(1, 'nifty50'),
    '1w': calculateReturn(7, 'nifty50'),
    '1m': calculateReturn(30, 'nifty50'),
    '3m': calculateReturn(90, 'nifty50'),
    '6m': calculateReturn(180, 'nifty50'),
    '1y': calculateReturn(365, 'nifty50'),
    '3y': calculateReturn(1095, 'nifty50'),
    si: calculateSinceInception(newData, currentIndex, 'nifty50'),
    dd: calculateCurrentDrawdown(newData, currentIndex, 'nifty50'),
    maxdd: calculateMaxDrawdown(newData, currentIndex, 'nifty50')
  }

  return [focusedReturns, nifty50Returns]
}

// Drawdown data calculation
export function calculateDrawdownData(newData: NewData[]): DrawdownData[] {
  return newData.map((data, index) => {
    const peak = Math.max(...newData.slice(0, index + 1).map(d => d.focused))
    const drawdown = ((data.focused - peak) / peak) * 100
    return { date: data.date, drawdown }
  })
}

// Helpers
function calculateYTDReturn(data: NewData[], currentDate: string, field: 'focused' | 'nifty50' = 'focused'): number {
  const currentYear = new Date(currentDate).getFullYear()
  const yearStart = data.find(d => new Date(d.date).getFullYear() === currentYear)
  const current = data.find(d => d.date === currentDate)
  if (!yearStart || !current) return 0
  return ((current[field] - yearStart[field]) / yearStart[field]) * 100
}

function calculateSinceInception(data: NewData[], currentIndex: number, field: 'focused' | 'nifty50' = 'focused'): number {
  const initial = data[0]
  const current = data[currentIndex]
  return ((current[field] - initial[field]) / initial[field]) * 100
}

function calculateCurrentDrawdown(data: NewData[], currentIndex: number, field: 'focused' | 'nifty50' = 'focused'): number {
  const peak = Math.max(...data.slice(0, currentIndex + 1).map(d => d[field]))
  const current = data[currentIndex][field]
  return ((current - peak) / peak) * 100
}

function calculateMaxDrawdown(data: NewData[], currentIndex: number, field: 'focused' | 'nifty50' = 'focused'): number {
  let maxDrawdown = 0
  let peak = data[0][field]
  for (let i = 1; i <= currentIndex; i++) {
    const current = data[i][field]
    if (current > peak) peak = current
    else maxDrawdown = Math.min(maxDrawdown, ((current - peak) / peak) * 100)
  }
  return maxDrawdown
}

// Default loader
export async function loadNewData(): Promise<NewData[]> {
  let data = await loadExcelData('/new_data.xlxs')
  if (data.length === 0) data = await loadCSVData('/new_data.csv')
  
  return data
}

// Sample fallback
