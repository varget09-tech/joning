import React, { useState, useMemo, useEffect } from 'react';
import { FurnitureItem, CirculationPath, DiagnosticIssue, PathType } from './types';
import { INITIAL_ITEMS, INITIAL_PATHS, PRESET_PLANS } from './data/initialData';
import { analyzeLayout, generateAutoPathsForNewItem } from './utils/analyzer';
import { HeaderBar } from './components/HeaderBar';
import { SidebarLeft } from './components/SidebarLeft';
import { SidebarRight } from './components/SidebarRight';
import { Canvas, CANVAS_WIDTH, CANVAS_HEIGHT } from './components/Canvas';

export default function App() {
  const [items, setItems] = useState<FurnitureItem[]>(() => {
    try {
      const saved = localStorage.getItem('zoning_simulator_items_v2');
      return saved ? JSON.parse(saved) : INITIAL_ITEMS;
    } catch {
      return INITIAL_ITEMS;
    }
  });

  const [paths, setPaths] = useState<CirculationPath[]>(() => {
    try {
      const saved = localStorage.getItem('zoning_simulator_paths_v2');
      return saved ? JSON.parse(saved) : INITIAL_PATHS;
    } catch {
      return INITIAL_PATHS;
    }
  });

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [activeIssue, setActiveIssue] = useState<DiagnosticIssue | null>(null);
  const [activePresetId, setActivePresetId] = useState<string>('default');

  const [showGrid, setShowGrid] = useState<boolean>(true);
  const [showZoneHeatmap, setShowZoneHeatmap] = useState<boolean>(false);
  const [showSightlines, setShowSightlines] = useState<boolean>(true);
  const [snapToGrid, setSnapToGrid] = useState<boolean>(true);

  // Auto save layout to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('zoning_simulator_items_v2', JSON.stringify(items));
      localStorage.setItem('zoning_simulator_paths_v2', JSON.stringify(paths));
    } catch {
      // Ignore fallback
    }
  }, [items, paths]);

  // Real-time Spatial & Circulation Analysis
  const { issues, scores } = useMemo(() => {
    return analyzeLayout(items, paths);
  }, [items, paths]);

  // Selected Furniture item
  const selectedItem = useMemo(() => {
    return items.find((i) => i.id === selectedId) || null;
  }, [items, selectedId]);

  // Update item position
  const handleUpdateItemPos = (id: string, x: number, y: number) => {
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, x, y } : item))
    );
  };

  // Rotate item 90 degrees
  const handleRotateItem = (id: string) => {
    setItems((prev) =>
      prev.map((item) => {
        if (item.id === id) {
          const currentRotation = item.rotation || 0;
          return { ...item, rotation: (currentRotation + 90) % 360 };
        }
        return item;
      })
    );
  };

  // Delete item
  const handleDeleteItem = (id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
    // Also remove associated circulation paths
    setPaths((prev) => prev.filter((p) => p.from !== id && p.to !== id));
    if (selectedId === id) setSelectedId(null);
  };

  // Update furniture details
  const handleUpdateItem = (updated: FurnitureItem) => {
    setItems((prev) => prev.map((item) => (item.id === updated.id) ? updated : item));
  };

  // Add new furniture from catalog
  const handleAddFurniture = (catalogItem: Omit<FurnitureItem, 'id' | 'x' | 'y'>) => {
    const offset = (items.length % 6) * 20;
    const newItem: FurnitureItem = {
      ...catalogItem,
      id: `item-${Date.now()}`,
      x: Math.round((CANVAS_WIDTH / 2 - catalogItem.w / 2 + offset) / 10) * 10,
      y: Math.round((CANVAS_HEIGHT / 2 - catalogItem.h / 2 + offset) / 10) * 10,
    };

    const autoPaths = generateAutoPathsForNewItem(newItem, items);

    setItems((prev) => [...prev, newItem]);
    if (autoPaths.length > 0) {
      setPaths((prev) => [...prev, ...autoPaths]);
    }
    setSelectedId(newItem.id);
  };

  // Add custom path
  const handleAddPath = (fromId: string, toId: string, label: string, type: PathType) => {
    const newPath: CirculationPath = {
      id: `path-${Date.now()}`,
      from: fromId,
      to: toId,
      label,
      type,
      custom: true,
    };
    setPaths((prev) => [...prev, newPath]);
  };

  // Remove path
  const handleRemovePath = (pathId: string) => {
    setPaths((prev) => prev.filter((p) => p.id !== pathId));
  };

  // Select Floorplan Preset
  const handleSelectPreset = (presetId: string) => {
    setActivePresetId(presetId);
    const preset = PRESET_PLANS.find((p) => p.id === presetId);
    if (preset) {
      setItems(preset.items);
      setPaths(preset.paths);
      setSelectedId(null);
      setActiveIssue(null);
    }
  };

  // Reset to initial
  const handleReset = () => {
    handleSelectPreset('default');
  };

  // Save layout snapshot alert
  const handleSaveSnapshot = () => {
    const dataStr = JSON.stringify({ items, paths }, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `zoning-layout-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Clear all items and paths
  const handleClearAllItems = () => {
    setItems([]);
    setPaths([]);
    setSelectedId(null);
    setActiveIssue(null);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-indigo-500 selection:text-white">
      {/* Top Navigation Header */}
      <HeaderBar
        scores={scores}
        activePresetId={activePresetId}
        snapToGrid={snapToGrid}
        onSelectPreset={handleSelectPreset}
        onReset={handleReset}
        onToggleSnap={() => setSnapToGrid(!snapToGrid)}
        onSaveSnapshot={handleSaveSnapshot}
      />

      {/* Main Studio Body (3-Column Layout) */}
      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
        {/* Left Control Sidebar */}
        <SidebarLeft
          items={items}
          paths={paths}
          selectedId={selectedId}
          showGrid={showGrid}
          showZoneHeatmap={showZoneHeatmap}
          showSightlines={showSightlines}
          onToggleGrid={() => setShowGrid(!showGrid)}
          onToggleZoneHeatmap={() => setShowZoneHeatmap(!showZoneHeatmap)}
          onToggleSightlines={() => setShowSightlines(!showSightlines)}
          onAddFurniture={handleAddFurniture}
          onAddPath={handleAddPath}
          onRemovePath={handleRemovePath}
          onDeleteItem={handleDeleteItem}
          onSelectItem={setSelectedId}
          onClearAllItems={handleClearAllItems}
        />

        {/* Center Stage: Interactive 2D Canvas */}
        <main className="flex-1 p-4 lg:p-8 flex items-center justify-center bg-slate-950 overflow-auto">
          <Canvas
            items={items}
            paths={paths}
            selectedId={selectedId}
            activeIssue={activeIssue}
            showGrid={showGrid}
            showZoneHeatmap={showZoneHeatmap}
            showSightlines={showSightlines}
            snapToGrid={snapToGrid}
            onSelectItem={setSelectedId}
            onUpdateItemPos={handleUpdateItemPos}
            onRotateItem={handleRotateItem}
            onDeleteItem={handleDeleteItem}
          />
        </main>

        {/* Right Diagnostic Sidebar */}
        <SidebarRight
          issues={issues}
          scores={scores}
          selectedItem={selectedItem}
          activeIssue={activeIssue}
          onSelectIssue={setActiveIssue}
          onUpdateItem={handleUpdateItem}
          onRotateItem={handleRotateItem}
          onDeleteItem={handleDeleteItem}
        />
      </div>
    </div>
  );
}
