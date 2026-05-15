import { useEffect, useState } from "react"
import { auth } from "../firebase"
import { RecaptchaVerifier, signInWithPhoneNumber } from "firebase/auth"

export default function PhoneAuth({ onAuth }) {
  const [phone, setPhone] = useState("")
  const [otp, setOtp] = useState("")
  const [confirmation, setConfirmation] = useState(null)
  const [error, setError] = useState("")

  useEffect(() => {
    if (!window.recaptchaVerifier) {
      window.recaptchaVerifier = new RecaptchaVerifier(
        auth,
        "recaptcha-container",
        { size: "invisible" }
      )
    }
  }, [])

  const sendOtp = async () => {
    try {
      const res = await signInWithPhoneNumber(
        auth,
        phone,
        window.recaptchaVerifier
      )
      setConfirmation(res)
    } catch (e) {
      setError(e.message)
    }
  }

  const verifyOtp = async () => {
    try {
      const res = await confirmation.confirm(otp)
      onAuth(res.user)
    } catch (e) {
      setError("Invalid OTP")
    }
  }

  return (
    <div style={{ padding: 40 }}>
      <h2>Login with Phone</h2>

      {!confirmation ? (
        <>
          <input
            placeholder="+91XXXXXXXXXX"
            value={phone}
            onChange={e => setPhone(e.target.value)}
          />
          <button onClick={sendOtp}>Send OTP</button>
        </>
      ) : (
        <>
          <input
            placeholder="Enter OTP"
            value={otp}
            onChange={e => setOtp(e.target.value)}
          />
          <button onClick={verifyOtp}>Verify OTP</button>
        </>
      )}

      {error && <p>{error}</p>}
      <div id="recaptcha-container"></div>
    </div>
  )
}
