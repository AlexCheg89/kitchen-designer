import React, { useEffect, useRef, forwardRef, useImperativeHandle, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls';
import { exportToImage, exportToPDF, saveProject } from '../utils/exportUtils';

const ThreeScene = forwardRef(({ items, selectedItem, onItemSelect, onItemUpdate, colors }, ref) => {
  const mountRef = useRef(null);
  const sceneRef = useRef(null);
  const cameraRef = useRef(null);
  const rendererRef = useRef(null);
  const controlsRef = useRef(null);
  const raycasterRef = useRef(new THREE.Raycaster());
  const mouseRef = useRef(new THREE.Vector2());
  const objectsRef = useRef(new Map());
  const animationFrameId = useRef(null);
  const [isInitialized, setIsInitialized] = useState(false);

  useImperativeHandle(ref, () => ({
    saveProject: () => saveProject(items),
    exportToImage: () => {
      if (rendererRef.current) {
        return exportToImage(rendererRef.current);
      }
      return Promise.resolve(null);
    },
    exportToEmail: () => {
      if (rendererRef.current) {
        exportToImage(rendererRef.current).then(imageData => {
          alert('Функция отправки по email будет реализована позже');
        });
      }
    }
  }));

  // Инициализация Three.js сцены
  const initThreeScene = () => {
    if (!mountRef.current) return;

    // Очистка предыдущей сцены, если существует
    if (sceneRef.current) {
      while(sceneRef.current.children.length > 0) { 
        sceneRef.current.remove(sceneRef.current.children[0]); 
      }
    }

    // Создание сцены
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xf0f0f0);
    sceneRef.current = scene;

    // Камера
    const camera = new THREE.PerspectiveCamera(
      75,
      mountRef.current.clientWidth / mountRef.current.clientHeight,
      0.1,
      1000
    );
    camera.position.set(5, 5, 5);
    camera.lookAt(0, 0, 0);
    cameraRef.current = camera;

    // Рендерер
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(mountRef.current.clientWidth, mountRef.current.clientHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    rendererRef.current = renderer;

    // Элементы управления
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controlsRef.current = controls;

    // Освещение
    const ambientLight = new THREE.AmbientLight(0x404040, 0.6);
    scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
    directionalLight.position.set(10, 10, 5);
    directionalLight.castShadow = true;
    scene.add(directionalLight);

    // Сетка для ориентира
    const gridHelper = new THREE.GridHelper(10, 10);
    scene.add(gridHelper);

    mountRef.current.appendChild(renderer.domElement);
    setIsInitialized(true);

    // Анимация
    const animate = () => {
      if (!mountRef.current) return;
      
      animationFrameId.current = requestAnimationFrame(animate);
      controls.update();
      renderer.render(scene, camera);
    };
    animate();
  };

  useEffect(() => {
    initThreeScene();

    // Обработка изменения размера
    const handleResize = () => {
      if (!mountRef.current || !cameraRef.current || !rendererRef.current) return;
      
      cameraRef.current.aspect = mountRef.current.clientWidth / mountRef.current.clientHeight;
      cameraRef.current.updateProjectionMatrix();
      rendererRef.current.setSize(mountRef.current.clientWidth, mountRef.current.clientHeight);
    };

    window.addEventListener('resize', handleResize);

    return () => {
      // Очистка при размонтировании компонента
      window.removeEventListener('resize', handleResize);
      
      if (animationFrameId.current) {
        cancelAnimationFrame(animationFrameId.current);
      }
      
      if (mountRef.current && rendererRef.current) {
        mountRef.current.removeChild(rendererRef.current.domElement);
      }
      
      if (rendererRef.current) {
        rendererRef.current.dispose();
      }
      
      if (controlsRef.current) {
        controlsRef.current.dispose();
      }
      
      // Очистка всех объектов
      objectsRef.current.clear();
    };
  }, []);

  // Обработка кликов для выбора объектов
  useEffect(() => {
    if (!isInitialized) return;

    const handleClick = (event) => {
      if (!mountRef.current || !cameraRef.current) return;

      const rect = mountRef.current.getBoundingClientRect();
      mouseRef.current.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      mouseRef.current.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

      raycasterRef.current.setFromCamera(mouseRef.current, cameraRef.current);
      
      const sceneObjects = Array.from(objectsRef.current.values()).map(obj => obj.mesh);
      const intersects = raycasterRef.current.intersectObjects(sceneObjects);

      if (intersects.length > 0) {
        const objectId = intersects[0].object.userData.id;
        onItemSelect(objectId);
      } else {
        onItemSelect(null);
      }
    };

    const mount = mountRef.current;
    if (mount && rendererRef.current) {
      mount.addEventListener('click', handleClick);
    }

    return () => {
      if (mount) {
        mount.removeEventListener('click', handleClick);
      }
    };
  }, [isInitialized, onItemSelect]);

  // Обновление объектов на сцене
  useEffect(() => {
    if (!sceneRef.current || !isInitialized) return;

    // Удаляем старые объекты, которых больше нет в items
    const currentIds = new Set(items.map(item => item.id));
    for (const [id, obj] of objectsRef.current.entries()) {
      if (!currentIds.has(id)) {
        sceneRef.current.remove(obj.mesh);
        // Очищаем материал и геометрию
        if (obj.mesh.material) {
          obj.mesh.material.dispose();
        }
        if (obj.mesh.geometry) {
          obj.mesh.geometry.dispose();
        }
        objectsRef.current.delete(id);
      }
    }

    // Добавляем или обновляем объекты
    items.forEach(item => {
      if (objectsRef.current.has(item.id)) {
        // Обновляем существующий объект
        const obj = objectsRef.current.get(item.id);
        obj.mesh.position.set(...item.position);
        obj.mesh.rotation.set(...item.rotation);
        
        // Обновляем цвет, если он изменился
        if (obj.mesh.material.color.getHexString() !== item.color.replace('#', '')) {
          obj.mesh.material.color.set(item.color);
        }
        
        // Подсвечиваем выбранный объект
        if (item.id === selectedItem) {
          obj.mesh.material.emissive.set(0x444444);
        } else {
          obj.mesh.material.emissive.set(0x000000);
        }
      } else {
        // Создаем новый объект
        const geometry = createGeometryForType(item.type);
        const material = new THREE.MeshLambertMaterial({ 
          color: item.color,
          transparent: true,
          opacity: 0.9
        });
        
        const mesh = new THREE.Mesh(geometry, material);
        mesh.position.set(...item.position);
        mesh.rotation.set(...item.rotation);
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        mesh.userData = { id: item.id, type: item.type };
        
        sceneRef.current.add(mesh);
        objectsRef.current.set(item.id, { mesh, type: item.type });
        
        // Подсвечиваем, если это выбранный объект
        if (item.id === selectedItem) {
          mesh.material.emissive.set(0x444444);
        }
      }
    });
  }, [items, selectedItem, isInitialized]);

  // Функции для создания геометрии по типу объекта
  const createGeometryForType = (type) => {
    switch(type) {
      case 'baseCabinet':
        return new THREE.BoxGeometry(2, 2, 2);
      case 'wallCabinet':
        return new THREE.BoxGeometry(2, 1.5, 1);
      case 'countertop':
        return new THREE.BoxGeometry(2.2, 0.1, 2.2);
      case 'sink':
        return new THREE.CylinderGeometry(0.5, 0.5, 0.2, 32);
      case 'stove':
        return new THREE.BoxGeometry(1.5, 0.8, 2);
      case 'refrigerator':
        return new THREE.BoxGeometry(1.8, 3, 2);
      case 'barCounter':
        return new THREE.BoxGeometry(3, 1.2, 1);
      default:
        return new THREE.BoxGeometry(1, 1, 1);
    }
  };

  return <div ref={mountRef} className="three-scene" style={{ width: '100%', height: '100%' }} />;
});

export default ThreeScene;