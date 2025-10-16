import React from 'react';

const ItemPanel = ({ onItemSelect }) => {
  const itemCategories = [
    {
      name: 'Шкафы',
      items: [
        { type: 'baseCabinet', name: 'Нижний шкаф' },
        { type: 'wallCabinet', name: 'Навесной шкаф' }
      ]
    },
    {
      name: 'Столешницы',
      items: [
        { type: 'countertop', name: 'Столешница' },
        { type: 'barCounter', name: 'Барная стойка' }
      ]
    },
    {
      name: 'Техника',
      items: [
        { type: 'sink', name: 'Мойка' },
        { type: 'stove', name: 'Плита' },
        { type: 'refrigerator', name: 'Холодильник' }
      ]
    }
  ];

  return (
    <div className="item-panel">
      {itemCategories.map(category => (
        <div key={category.name} className="item-category">
          <h3>{category.name}</h3>
          {category.items.map(item => (
            <div 
              key={item.type}
              className="item-option"
              onClick={() => onItemSelect(item.type)}
            >
              {item.name}
            </div>
          ))}
        </div>
      ))}
    </div>
  );
};

export default ItemPanel;