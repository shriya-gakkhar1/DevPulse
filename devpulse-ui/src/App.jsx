import { useState } from 'react'
import styles from './App.module.css'
import SearchBar from './components/SearchBar'
import Loader from './components/Loader'
import Dashboard from './components/Dashboard'
import { fetchUserData } from './api'

const getErrorMessage = (error) => {
  const detail = (error?.detail || error?.message || '').toString().toLowerCase()
  if (detail.includes('not found') || detail.includes('404')) {
    return 'No GitHub user found for that username.'
  }
  if (detail.includes('failed to fetch') || detail.includes('network')) {
    return 'Could not reach DevPulse API — try again shortly.'
  }
  return 'Could not reach DevPulse API — try again shortly.'
}

function App() {
  const [usernameInput, setUsernameInput] = useState('')
  const [activeUsername, setActiveUsername] = useState('')
  const [userData, setUserData] = useState(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSearch = async (username) => {
    setError('')
    setIsLoading(true)
    setActiveUsername(username)

    try {
      const data = await fetchUserData(username)
      setUserData(data)
    } catch (err) {
      setError(getErrorMessage(err))
      setUserData(null)
    } finally {
      setIsLoading(false)
    }
  }

  const handleInputChange = (value) => {
    setUsernameInput(value)
    if (error) {
      setError('')
    }
  }

  if (isLoading) {
    return <Loader username={activeUsername || usernameInput} />
  }

  if (userData) {
    return <Dashboard userData={userData} onReset={() => setUserData(null)} />
  }

  return (
    <div className={styles.app}>
      <div className={styles.brand}>
        <span className={styles.brandDot}></span>
        DevPulse
      </div>
      <div className={styles.hero}>
        <h1 className={styles.title}>GitHub activity, distilled.</h1>
        <p className={styles.subtitle}>
          Enter any GitHub username to see their developer fingerprint.
        </p>
        <SearchBar onSearch={handleSearch} onInputChange={handleInputChange} error={error} />
      </div>
      <div className={styles.stack}>Built with FastAPI · PostgreSQL · React</div>
    </div>
  )
}

export default App
