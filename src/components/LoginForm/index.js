import {Component} from 'react'
import {Link} from 'react-router-dom'
import {AiOutlineEye, AiOutlineEyeInvisible} from 'react-icons/ai'
import {BsChatLeft} from 'react-icons/bs'
import Cookies from 'js-cookie'
import './index.css'

class LoginForm extends Component {
  state = {
    username: '',
    password: '',
    showPassword: false,
    errorMsg: '',
  }

  onChangeUsername = event => {
    this.setState({username: event.target.value})
  }

  onChangePassword = event => {
    this.setState({password: event.target.value})
  }

  onTogglePassword = () => {
    this.setState(prevState => ({
      showPassword: !prevState.showPassword,
    }))
  }

  onSubmitForm = async event => {
  event.preventDefault()
  const { username, password } = this.state
  const logindetails = { username, password }
  const url = 'https://pulsechat-backend-p3tc.onrender.com/user/login'

  const options = {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(logindetails),
  }

  try {
    const response = await fetch(url, options)
    const data = await response.json()
    console.log(data)

    if (response.ok === true) {
      const { history } = this.props
      Cookies.set('jwt_token', data.jwtToken, { expires: 30 })
      history.replace('/')
    } else {
      this.setState({ showSubmitError: true, errorMsg: data.error_msg })
    }
  } catch (error) {
    console.error('Login Error:', error)
    this.setState({ 
      showSubmitError: true, 
      errorMsg: 'Server connection failed. Please try again later.' 
    })
  }
}

  render() {
    const {username, password, showPassword, errorMsg} = this.state

    return (
      <div className="pulse-login-bg">
        <div className="pulse-login-card">
          {/* Left / Top Brand & Chat Preview Panel */}
          <div className="pulse-brand-panel">
            {/* Brand Logo */}
            <div className="pulse-logo-row">
             <div className="pulse-logo-box">
                <BsChatLeft size={18} />
            </div>
              <span className="pulse-brand-name">PulseChat</span>
            </div>

            {/* Chat Bubbles Preview (Visible on Desktop >= 768px) */}
            <div className="pulse-bubbles-wrapper">
              <div className="chat-bubble received-bubble">
                <p className="bubble-meta">Kiran • Just now</p>
                <p className="bubble-text">
                  Hey! Are we still on for the React project review at 5 PM? 🚀
                </p>
              </div>

              <div className="chat-bubble sent-bubble">
                <p className="bubble-meta sent-meta">You • Seen</p>
                <p className="bubble-text sent-text">
                  Yes! Just logging into PulseChat now. Let&apos;s connect!
                </p>
              </div>
            </div>

            {/* Bottom Tagline & Features */}
            <div className="pulse-brand-footer">
              <h2 className="pulse-tagline">
                Stay connected with your team anytime, anywhere.
              </h2>
              <div className="pulse-features-row">
                <span className="feature-item">⚡ Instant Delivery</span>
                <span className="feature-item">🛡️ JWT Secured</span>
                <span className="feature-item">👥 Group Rooms</span>
              </div>
            </div>
          </div>

          {/* Right / Bottom Login Form Panel */}
          <form className="pulse-form-panel" onSubmit={this.onSubmitForm}>
            <h1 className="pulse-form-title">Welcome Back</h1>
            <p className="pulse-form-subtitle">
              Enter your credentials to access your chats
            </p>

            {/* Username Field */}
            <div className="pulse-input-group">
              <label className="pulse-label" htmlFor="username">
                USERNAME
              </label>
              <input
                type="text"
                id="username"
                className="pulse-input"
                placeholder="Enter your username"
                value={username}
                onChange={this.onChangeUsername}
                required
              />
            </div>

            {/* Password Field with Eye Icon */}
            <div className="pulse-input-group">
              <label className="pulse-label" htmlFor="password">
                PASSWORD
              </label>
              <div className="pulse-password-box">
                <input
                  type={showPassword ? 'text' : 'password'}
                  id="password"
                  className="pulse-input pulse-password-input"
                  placeholder="Enter your password"
                  value={password}
                  onChange={this.onChangePassword}
                  required
                />
                <button
                    type="button"
                    className="pulse-eye-btn"
                    onClick={this.onTogglePassword}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                    {showPassword ? (
                        <AiOutlineEyeInvisible size={20} />
                    ) : (
                        <AiOutlineEye size={20} />
                    )}
                </button>
              </div>
            </div>

            {errorMsg !== '' && <p className="pulse-error">*{errorMsg}</p>}

            <button type="submit" className="pulse-submit-btn">
              Login
            </button>

            <p className="pulse-switch-text">
              Don&apos;t have an account?{' '}
              <Link to="/register" className="pulse-switch-link">
                Register
              </Link>
            </p>
          </form>
        </div>
      </div>
    )
  }
}

export default LoginForm