import { useState, useEffect } from "react"
import { onAuthStateChanged } from "firebase/auth"
import { auth } from "./firebase"
import { GameProvider } from "./context/GameContext"
import Layout from "./components/Layout"

function App() {
  const [user, setUser] = useState(null)

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser)
    })
    return () => unsubscribe()
  }, [])

  return (
    <GameProvider user={user}>
      <Layout user={user} setUser={setUser} />
    </GameProvider>
  )
}

export default App
