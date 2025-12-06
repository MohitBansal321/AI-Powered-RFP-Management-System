import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Home from './pages/Home';
import Vendors from './pages/Vendors';
import RfpDetails from './pages/RfpDetails';

function App() {
  return (
    <Router>
      <Layout>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/vendors" element={<Vendors />} />
          <Route path="/rfps/:id" element={<RfpDetails />} />
        </Routes>
      </Layout>
    </Router>
  );
}

export default App;
