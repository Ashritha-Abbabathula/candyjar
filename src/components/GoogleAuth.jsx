import { auth } from "../firebase"
import { GoogleAuthProvider, signInWithPopup } from "firebase/auth"

export default function GoogleAuth({ onAuth, style }) {
  const login = async () => {
    const provider = new GoogleAuthProvider()
    const res = await signInWithPopup(auth, provider)
    onAuth(res.user)
  }

  return (
    <button onClick={login} style={style}>
      Login
    </button>
  )
}



