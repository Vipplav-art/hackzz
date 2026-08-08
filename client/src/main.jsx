import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import axios from 'axios'
import * as bootstrap from 'bootstrap'
import 'bootstrap/dist/js/bootstrap.bundle.min.js'
import './index.css'
import App from './App.jsx'

const API_URL = "https://hackzz.onrender.com/api"

axios.defaults.baseURL = API_URL

window.bootstrap = bootstrap

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
