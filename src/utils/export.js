import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import 'jspdf-autotable';

export const exportToExcel = (data, fileName = 'Report', sheetName = 'Data') => {
  try {
    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, sheetName);
    
    // Auto-fit columns
    const maxCols = data.reduce((acc, row) => {
      Object.keys(row).forEach((key, idx) => {
        const val = row[key] ? String(row[key]) : "";
        acc[idx] = Math.max(acc[idx] || 0, val.length, key.length);
      });
      return acc;
    }, []);
    
    ws['!cols'] = maxCols.map(len => ({ wch: len + 3 }));
    
    XLSX.writeFile(wb, `${fileName}_${new Date().toISOString().split('T')[0]}.xlsx`);
    return { success: true };
  } catch (error) {
    console.error("Excel Export Error:", error);
    return { success: false, error: error.message };
  }
};

export const exportToPDF = (data, title = 'Report', columns = [], headers = [], filename = 'report') => {
  try {
    const doc = jsPDF({ orientation: 'landscape' });
    
    // Add corporate header
    doc.setFont("helvetica", "bold");
    doc.setFontSize(18);
    doc.setTextColor(15, 23, 42); // slate 900
    doc.text("PMMPL Payment Management System", 14, 20);
    
    doc.setFontSize(12);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(100, 116, 139); // slate 500
    doc.text(`${title} - Generated on ${new Date().toLocaleDateString('en-IN')}`, 14, 27);
    
    // Draw boundary line
    doc.setDrawColor(226, 232, 240); // slate 200
    doc.line(14, 32, 280, 32);

    // Map rows matching headers
    const tableData = data.map(item => 
      columns.map(col => {
        const val = item[col];
        if (typeof val === 'number') {
          // Format as currency if it's amount
          if (col.toLowerCase().includes('amount')) {
            return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(val);
          }
          return val;
        }
        if (val && (col.toLowerCase().includes('date') || col.toLowerCase().includes('at') || col.toLowerCase().includes('timestamp'))) {
          // Format date
          try {
            const date = new Date(val);
            if (!isNaN(date.getTime())) {
              return date.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
            }
          } catch(e) {}
        }
        return val !== undefined && val !== null ? String(val) : '-';
      })
    );

    // Generate table
    doc.autoTable({
      startY: 36,
      head: [headers],
      body: tableData,
      theme: 'striped',
      headStyles: {
        fillColor: [37, 99, 235], // royal blue
        textColor: [255, 255, 255],
        fontSize: 9,
        fontStyle: 'bold'
      },
      bodyStyles: {
        fontSize: 8,
        textColor: [51, 65, 85] // slate 700
      },
      alternateRowStyles: {
        fillColor: [248, 250, 252] // slate 50
      },
      columnStyles: {
        // Right align numeric values if any
        ...columns.reduce((acc, col, idx) => {
          if (col.toLowerCase().includes('amount') || col.toLowerCase().includes('days')) {
            acc[idx] = { halign: 'right' };
          }
          return acc;
        }, {})
      },
      margin: { top: 35, left: 14, right: 14, bottom: 15 },
      didDrawPage: (data) => {
        // Page number in footer
        const str = `Page ${doc.internal.getNumberOfPages()}`;
        doc.setFontSize(8);
        doc.setFont("helvetica", "normal");
        doc.setTextColor(148, 163, 184); // slate 400
        doc.text(str, data.settings.margin.left, doc.internal.pageSize.height - 10);
      }
    });

    doc.save(`${filename}_${new Date().toISOString().split('T')[0]}.pdf`);
    return { success: true };
  } catch (error) {
    console.error("PDF Export Error:", error);
    return { success: false, error: error.message };
  }
};

export const printDocument = (elemId, title = 'Report') => {
  const printContent = document.getElementById(elemId);
  if (!printContent) return;

  const originalContent = document.body.innerHTML;
  
  // Create printing window/frame simulation
  const style = `
    <style>
      body { font-family: sans-serif; padding: 20px; color: #333; }
      table { width: 100%; border-collapse: collapse; margin-top: 20px; }
      th, td { border: 1px solid #ddd; padding: 8px; text-align: left; font-size: 12px; }
      th { background-color: #f2f2f2; font-weight: bold; }
      h1 { font-size: 20px; margin-bottom: 5px; }
      h2 { font-size: 14px; color: #666; margin-top: 0; }
      .no-print { display: none !important; }
    </style>
  `;

  const printWindow = window.open('', '_blank');
  printWindow.document.write('<html><head><title>' + title + '</title>');
  printWindow.document.write(style);
  printWindow.document.write('</head><body>');
  printWindow.document.write('<h1>PMMPL Payment Management System</h1>');
  printWindow.document.write('<h2>' + title + ' - Printed on ' + new Date().toLocaleDateString('en-IN') + '</h2>');
  printWindow.document.write(printContent.innerHTML);
  printWindow.document.write('</body></html>');
  
  printWindow.document.close();
  printWindow.focus();
  
  // Wait short time for content to render and trigger print
  setTimeout(() => {
    printWindow.print();
    printWindow.close();
  }, 250);
};
