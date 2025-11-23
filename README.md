# FURNWORLD INDIA - Admin Follow-Up Management System

A responsive web application for managing admin follow-up operations including production raw materials stock, customer details, work orders, and employee salary records.

## Features

- **Authentication System**: Secure login with multi-admin support
- **Production Raw Materials Stock**: Complete CRUD operations for managing raw materials inventory
- **Customer Details for Sales**: Manage customer information and sales data
- **Production Work Order List**: Track daily work orders with filtering capabilities
- **Employee Daily Salary Details**: Calculate and manage employee daily salary records
- **Excel Export**: Export all data modules to Excel format (.xlsx)
- **Responsive Design**: Works seamlessly on desktop, tablet, and mobile devices

## Technology Stack

- **HTML5**: Structure and markup
- **CSS3**: Styling with responsive design
- **Vanilla JavaScript**: No frameworks, pure JavaScript
- **localStorage**: Browser-based data storage
- **SheetJS (xlsx.js)**: Excel export functionality
- **Font Awesome**: Icons

## Getting Started

### Prerequisites

- A modern web browser (Chrome, Firefox, Safari, Edge)
- No server required - runs entirely in the browser

### Installation

1. Clone or download this repository
2. Open `index.html` in your web browser
3. Use the default credentials to login:
   - **Username**: `admin`
   - **Password**: `admin123`

### File Structure

```
Website/
├── index.html              # Login page
├── dashboard.html          # Main dashboard
├── css/
│   ├── style.css          # Main stylesheet
│   └── responsive.css     # Responsive breakpoints
├── js/
│   ├── auth.js            # Authentication logic
│   ├── dashboard.js       # Dashboard navigation
│   ├── materials.js       # Raw Materials CRUD
│   ├── customers.js       # Customer Details CRUD
│   ├── workorders.js      # Work Orders CRUD
│   ├── employees.js       # Employee Salary CRUD
│   └── excel-export.js    # Excel export utilities
├── lib/
│   └── xlsx.full.min.js   # SheetJS library
└── README.md
```

## Usage

### Login

1. Open `index.html` in your browser
2. Enter your username and password
3. Click "Login" to access the dashboard

### Dashboard

The dashboard provides an overview with statistics for all modules:
- Raw Materials count
- Customers count
- Work Orders count
- Employee Records count

### Raw Materials Management

- **Add Material**: Click "Add Material" button
- **Edit Material**: Click "Edit" button on any material row
- **Delete Material**: Click "Delete" button on any material row
- **Search**: Use the search bar to filter materials
- **Export**: Click "Export to Excel" to download data

### Customer Management

- **Add Customer**: Click "Add Customer" button
- **Edit Customer**: Click "Edit" button on any customer row
- **Delete Customer**: Click "Delete" button on any customer row
- **Search**: Use the search bar to filter customers
- **Export**: Click "Export to Excel" to download data

### Work Orders Management

- **Add Work Order**: Click "Add Work Order" button
- **Edit Work Order**: Click "Edit" button on any work order row
- **Delete Work Order**: Click "Delete" button on any work order row
- **Search**: Use the search bar to filter work orders
- **Date Filter**: Filter work orders by specific date or click "Today" for today's orders
- **Export**: Click "Export to Excel" to download data

### Employee Salary Management

- **Add Record**: Click "Add Record" button
- **Edit Record**: Click "Edit" button on any employee row
- **Delete Record**: Click "Delete" button on any employee row
- **Search**: Use the search bar to filter employees
- **Date Filter**: Filter records by specific date
- **Auto Calculation**: Total salary is automatically calculated based on daily rate, hours worked, and overtime
- **Export**: Click "Export to Excel" to download data

### Excel Export

All modules support Excel export:
1. Navigate to any module
2. Click "Export to Excel" button
3. The file will be downloaded with a timestamp in the filename

## Data Storage

All data is stored in the browser's localStorage. This means:
- Data persists between sessions
- Data is specific to each browser
- No server or database required
- Data can be cleared by clearing browser storage

### localStorage Keys

- `furnworld_admins`: Admin user accounts
- `furnworld_materials`: Raw materials data
- `furnworld_customers`: Customer data
- `furnworld_workorders`: Work orders data
- `furnworld_employees`: Employee salary data
- `furnworld_current_user`: Current logged-in user session

## Security Notes

- Passwords are stored in plain text in localStorage (for demo purposes)
- In a production environment, implement proper password hashing
- Consider implementing session timeouts
- Add input validation and sanitization for production use

## Browser Compatibility

- Chrome (recommended)
- Firefox
- Safari
- Edge
- Opera

## Responsive Design

The application is fully responsive with breakpoints:
- **Desktop**: > 1024px
- **Tablet**: 768px - 1024px
- **Mobile**: < 768px

## Support

For issues or questions, please contact the development team.

## License

This project is proprietary software for FURNWORLD INDIA.

---

**FURNWORLD INDIA** - Admin Follow-Up Management System

