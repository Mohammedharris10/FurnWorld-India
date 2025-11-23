// Excel Export Utility Module
class ExcelExport {
    static exportToExcel(data, filename) {
        if (typeof XLSX === 'undefined') {
            console.error('SheetJS library not loaded');
            alert('Excel export library not loaded. Please ensure xlsx.full.min.js is included.');
            return;
        }

        if (!data || data.length === 0) {
            alert('No data to export');
            return;
        }

        try {
            // Create a new workbook
            const wb = XLSX.utils.book_new();

            // Convert data array to worksheet
            const ws = XLSX.utils.json_to_sheet(data);

            // Set column widths
            const colWidths = [];
            const headers = Object.keys(data[0]);
            headers.forEach(header => {
                const maxLength = Math.max(
                    header.length,
                    ...data.map(row => String(row[header] || '').length)
                );
                colWidths.push({ wch: Math.min(maxLength + 2, 50) });
            });
            ws['!cols'] = colWidths;

            // Add worksheet to workbook
            XLSX.utils.book_append_sheet(wb, ws, 'Sheet1');

            // Generate filename with timestamp
            const timestamp = new Date().toISOString().split('T')[0];
            const fullFilename = `${filename}_${timestamp}.xlsx`;

            // Write file and trigger download
            XLSX.writeFile(wb, fullFilename);
        } catch (error) {
            console.error('Error exporting to Excel:', error);
            alert('Error exporting to Excel. Please try again.');
        }
    }

    static exportMultipleSheets(sheets, filename) {
        if (typeof XLSX === 'undefined') {
            console.error('SheetJS library not loaded');
            alert('Excel export library not loaded. Please ensure xlsx.full.min.js is included.');
            return;
        }

        try {
            const wb = XLSX.utils.book_new();

            sheets.forEach(sheet => {
                const ws = XLSX.utils.json_to_sheet(sheet.data);
                
                // Set column widths
                if (sheet.data && sheet.data.length > 0) {
                    const headers = Object.keys(sheet.data[0]);
                    const colWidths = headers.map(header => {
                        const maxLength = Math.max(
                            header.length,
                            ...sheet.data.map(row => String(row[header] || '').length)
                        );
                        return { wch: Math.min(maxLength + 2, 50) };
                    });
                    ws['!cols'] = colWidths;
                }

                XLSX.utils.book_append_sheet(wb, ws, sheet.name || 'Sheet');
            });

            const timestamp = new Date().toISOString().split('T')[0];
            const fullFilename = `${filename}_${timestamp}.xlsx`;
            XLSX.writeFile(wb, fullFilename);
        } catch (error) {
            console.error('Error exporting to Excel:', error);
            alert('Error exporting to Excel. Please try again.');
        }
    }
}

