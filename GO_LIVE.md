# How to Go Live - FURNWORLD INDIA Admin Website

## Quick Start (Recommended)

### Option 1: Using Node.js Server (Easiest)

1. **Double-click** `start-server.bat` (Windows) or run `start-server.ps1` (PowerShell)
2. The server will start automatically
3. Open your browser and go to: **http://localhost:3000**

**OR** manually run:
```bash
node server.js
```

### Option 2: Using Python (If Node.js is not installed)

Open terminal/command prompt in the project folder and run:

**Python 3:**
```bash
python -m http.server 3000
```

**Python 2:**
```bash
python -m SimpleHTTPServer 3000
```

Then open: **http://localhost:3000**

### Option 3: Using PHP (If PHP is installed)

Open terminal/command prompt in the project folder and run:
```bash
php -S localhost:3000
```

Then open: **http://localhost:3000**

### Option 4: Using Live Server Extension (VS Code)

1. Install "Live Server" extension in VS Code
2. Right-click on `index.html`
3. Select "Open with Live Server"

## Access the Website

Once the server is running:
- **Login Page**: http://localhost:3000
- **Default Credentials**:
  - Username: `admin`
  - Password: `admin123`

## Troubleshooting

### Port 3000 Already in Use

If port 3000 is busy, you can:
1. Change the PORT in `server.js` to another number (e.g., 3001, 8080)
2. Or stop the application using port 3000

### Node.js Not Found

If you get "Node.js not found" error:
1. Download and install Node.js from: https://nodejs.org/
2. Restart your terminal/command prompt
3. Try again

### CORS Issues

If you encounter CORS (Cross-Origin) errors:
- Make sure you're accessing via `http://localhost:3000` (not `file://`)
- The server handles CORS automatically

## Production Deployment

For production deployment, you can:

1. **Deploy to GitHub Pages** (Free)
   - Push code to GitHub repository
   - Enable GitHub Pages in repository settings

2. **Deploy to Netlify** (Free)
   - Drag and drop the folder to Netlify
   - Or connect your GitHub repository

3. **Deploy to Vercel** (Free)
   - Install Vercel CLI: `npm i -g vercel`
   - Run `vercel` in the project folder

4. **Deploy to any Web Hosting**
   - Upload all files via FTP
   - Ensure `index.html` is in the root directory

## Notes

- The server runs on **port 3000** by default
- All data is stored in browser **localStorage**
- No database required - everything works client-side
- The server is only needed for proper file serving and CORS handling

---

**FURNWORLD INDIA** - Admin Follow-Up Management System

