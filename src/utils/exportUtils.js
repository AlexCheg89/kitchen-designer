import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

// Экспорт в изображение
export const exportToImage = (renderer) => {
  return new Promise((resolve) => {
    const canvas = renderer.domElement;
    const image = canvas.toDataURL('image/png');
    resolve(image);
  });
};

// Экспорт в PDF
export const exportToPDF = (renderer) => {
  return new Promise((resolve) => {
    const canvas = renderer.domElement;
    const imgData = canvas.toDataURL('image/png');
    const pdf = new jsPDF();
    const imgProps = pdf.getImageProperties(imgData);
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;
    
    pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
    pdf.save('kitchen-design.pdf');
    resolve();
  });
};

// Сохранение проекта
export const saveProject = (items) => {
  const projectData = {
    items: items,
    timestamp: new Date().toISOString()
  };
  
  localStorage.setItem('kitchenProject', JSON.stringify(projectData));
  alert('Проект сохранен!');
};

// Загрузка проекта
export const loadProject = () => {
  const savedProject = localStorage.getItem('kitchenProject');
  if (savedProject) {
    return JSON.parse(savedProject);
  }
  return null;
};