import React from 'react';

const Toolbar = ({ onSave, onPrint, onEmail }) => {
  return (
    <div className="toolbar">
      <h1>3D Конструктор кухни</h1>
      <div className="toolbar-buttons">
        <button onClick={onSave}>Сохранить проект</button>
        <button onClick={onPrint}>Печать</button>
        <button onClick={onEmail}>Отправить на почту</button>
      </div>
    </div>
  );
};

export default Toolbar;