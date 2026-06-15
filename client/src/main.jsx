import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import "@fontsource/poppins";
import './index.css'
import App from './App.jsx'
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
    <ToastContainer
      position={window.innerWidth < 1024 ? "top-center" : "top-right"}
      autoClose={2500}
    />
  </StrictMode>,
)
