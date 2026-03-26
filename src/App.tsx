import React from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout/Layout';
import Home from './components/Home/Home';
import About from './components/About/About';
import AttitudesPreferences from './components/Section1/AttitudesPreferences';

function App() {
  return (
    <HashRouter>
      <Layout>
        <Routes>
          <Route path="/" element={<Navigate to="/home" replace />} />
          <Route path="/home" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/attitudes" element={<AttitudesPreferences />} />
        </Routes>
      </Layout>
    </HashRouter>
  );
}

export default App;
