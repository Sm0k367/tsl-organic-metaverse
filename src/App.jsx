import React, { useState } from 'react';
import Scene from './components/Scene';
import MediaUploader from './components/MediaUploader';
import GenerativeArt from './components/GenerativeArt';
import PhysicsScene from './components/PhysicsScene';
import './App.css';

function App() {
  const [mediaFile, setMediaFile] = useState(null);
  const [analyser, setAnalyser] = useState(null);

  const handleMediaUpload = (file) => {
    setMediaFile(file);
  };

  return (
    <div className="App">
      <div style={{ position: 'absolute', top: 10, left: 10, zIndex: 1 }}>
        <MediaUploader onMediaUpload={handleMediaUpload} />
      </div>
      <Scene mediaFile={mediaFile} setAnalyser={setAnalyser} />
      <GenerativeArt audioAnalyser={analyser} />
      <PhysicsScene />
    </div>
  );
}

export default App;
