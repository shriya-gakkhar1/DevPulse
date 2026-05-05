import { useState } from 'react'
import styles from './SearchBar.module.css'

const EXAMPLES = ['torvalds', 'gaearon', 'sindresorhus']

export default function SearchBar({ onSearch, onInputChange, error }) {
  const [value, setValue] = useState('')

  const handleChange = (event) => {
    const next = event.target.value
    setValue(next)
    if (onInputChange) {
      onInputChange(next)
    }
  }

  const submit = (name) => {
    const trimmed = name.trim()
    if (!trimmed) return
    onSearch(trimmed)
  }

  const handleKeyDown = (event) => {
    if (event.key === 'Enter') {
      submit(value)
    }
  }

  return (
    <div className={styles.wrapper}>
      <div className={styles.controls}>
        <input
          className={styles.input}
          type="text"
          placeholder="GitHub username"
          value={value}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          aria-label="GitHub username"
        />
        <button className={styles.button} type="button" onClick={() => submit(value)}>
          Search
        </button>
      </div>
      {error ? <div className={styles.error}>{error}</div> : null}
      <div className={styles.examples}>
        {EXAMPLES.map((name) => (
          <button
            key={name}
            type="button"
            className={styles.chip}
            onClick={() => {
              setValue(name)
              if (onInputChange) {
                onInputChange(name)
              }
              submit(name)
            }}
          >
            {name}
          </button>
        ))}
      </div>
    </div>
  )
}
