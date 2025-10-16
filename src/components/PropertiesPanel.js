import React from 'react';

const PropertiesPanel = ({ selectedItem, colors, onColorChange, onItemUpdate, onItemRemove }) => {
  const colorOptions = [
    '#8B4513', '#964B00', '#D2B48C', // Коричневые оттенки
    '#FFFFFF', '#F5F5F5', '#E8E8E8', // Белые оттенки
    '#2F4F4F', '#696969', '#808080', // Серые оттенки
    '#000080', '#191970', '#00008B'  // Синие оттенки
  ];

  const materialOptions = [
    { name: 'Дуб', color: '#D2B48C' },
    { name: 'Орех', color: '#8B4513' },
    { name: 'Белый глянец', color: '#FFFFFF' },
    { name: 'Серый мат', color: '#696969' }
  ];

  if (!selectedItem) {
    return (
      <div className="properties-panel">
        <h3>Свойства</h3>
        <div className="no-selection">
          Выберите элемент для редактирования
        </div>
      </div>
    );
  }

  return (
    <div className="properties-panel">
      <h3>Свойства элемента</h3>
      
      <div className="color-picker">
        <label>Цвет:</label>
        <div className="color-options">
          {colorOptions.map(color => (
            <div
              key={color}
              className="color-option"
              style={{ backgroundColor: color }}
              onClick={() => onItemUpdate(selectedItem.id, { color })}
            />
          ))}
        </div>
      </div>

      <div className="color-picker">
        <label>Материал:</label>
        <div className="material-options">
          {materialOptions.map(material => (
            <div
              key={material.name}
              className="material-option"
              onClick={() => onItemUpdate(selectedItem.id, { color: material.color })}
            >
              {material.name}
            </div>
          ))}
        </div>
      </div>

      <div className="position-controls">
        <h4>Положение</h4>
        
        <div className="control-group">
          <label>X:</label>
          <input 
            type="number" 
            value={selectedItem.position[0]}
            onChange={(e) => onItemUpdate(selectedItem.id, { 
              position: [parseFloat(e.target.value), selectedItem.position[1], selectedItem.position[2]] 
            })}
          />
        </div>
        
        <div className="control-group">
          <label>Y:</label>
          <input 
            type="number" 
            value={selectedItem.position[1]}
            onChange={(e) => onItemUpdate(selectedItem.id, { 
              position: [selectedItem.position[0], parseFloat(e.target.value), selectedItem.position[2]] 
            })}
          />
        </div>
        
        <div className="control-group">
          <label>Z:</label>
          <input 
            type="number" 
            value={selectedItem.position[2]}
            onChange={(e) => onItemUpdate(selectedItem.id, { 
              position: [selectedItem.position[0], selectedItem.position[1], parseFloat(e.target.value)] 
            })}
          />
        </div>
      </div>

      <button 
        className="remove-button"
        onClick={() => onItemRemove(selectedItem.id)}
      >
        Удалить элемент
      </button>
    </div>
  );
};

export default PropertiesPanel;