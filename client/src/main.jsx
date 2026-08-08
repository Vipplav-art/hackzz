import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import axios from 'axios'
import * as bootstrap from 'bootstrap'
import 'bootstrap/dist/js/bootstrap.bundle.min.js'
import './index.css'
import App from './App.jsx'

axios.defaults.baseURL = 'https://hackzz.onrender.com'

window.bootstrap = bootstrap

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>
)