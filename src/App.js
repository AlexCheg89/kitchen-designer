import React, { useState, useRef } from 'react';
import ThreeScene from './components/ThreeScene';
import Toolbar from './components/Toolbar';
import ItemPanel from './components/ItemPanel';
import PropertiesPanel from './components/PropertiesPanel';
import './App.css';

function App() {
  const [selectedItem, setSelectedItem] = useState(null);
  const [items, setItems] = useState([]);
  const [colors, setColors] = useState({
    cabinets: '#8B4513',
    countertop: '#F5F5DC'
  });
  const sceneRef = useRef();

  const addItem = (itemType) => {
    const newItem = {
      id: Date.now(),
      type: itemType,
      position: [0, 0, 0],
      rotation: [0, 0, 0],
      color: colors.cabinets
    };
    setItems([...items, newItem]);
    setSelectedItem(newItem.id);
  };

  const updateItem = (id, updates) => {
    setItems(items.map(item => 
      item.id === id ? { ...item, ...updates } : item
    ));
  };

  const removeItem = (id) => {
    setItems(items.filter(item => item.id !== id));
    if (selectedItem === id) setSelectedItem(null);
  };

  const handleColorChange = (element, color) => {
    setColors({ ...colors, [element]: color });
    
    // Применить цвет к выбранному элементу или всем элементам этого типа
    if (selectedItem) {
      const item = items.find(item => item.id === selectedItem);
      if (item && item.type === element) {
        updateItem(selectedItem, { color });
      }
    }
  };

  return (
    <div className="app">
      <Toolbar 
        onSave={() => sceneRef.current?.saveProject()}
        onPrint={() => sceneRef.current?.exportToImage()}
        onEmail={() => sceneRef.current?.exportToEmail()}
      />
      
      <div className="main-content">
        <ItemPanel onItemSelect={addItem} />
        
        <div className="scene-container">
          <ThreeScene
            ref={sceneRef}
            items={items}
            selectedItem={selectedItem}
            onItemSelect={setSelectedItem}
            onItemUpdate={updateItem}
            colors={colors}
          />
        </div>
        
        <PropertiesPanel
          selectedItem={items.find(item => item.id === selectedItem)}
          colors={colors}
          onColorChange={handleColorChange}
          onItemUpdate={updateItem}
          onItemRemove={removeItem}
        />
      </div>
    </div>
  );
}

export default App;