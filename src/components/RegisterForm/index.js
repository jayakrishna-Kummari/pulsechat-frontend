import {Component} from 'react'
import {Link, Redirect} from 'react-router-dom'
import Cookies from 'js-cookie'
import {AiOutlineEye, AiOutlineEyeInvisible} from 'react-icons/ai'
import './index.css'

class RegisterForm extends Component {
  state = {
    name:'',
    username: '',
    password: '',
    confirmPassword: '',
    showPassword: false,
    showConfirmPassword: false,
    showSubmitError: false,
    errorMsg: '',
  }

  onChangeName = (event) =>{
    this.setState({name: event.target.value})
  }

  onChangeUsername = event => {
    this.setState({username: event.target.value})
  }

  onChangePassword = event => {
    this.setState({password: event.target.value})
  }

  onChangeConfirmPassword = event => {
    this.setState({confirmPassword: event.target.value})
  }

  onToggleShowPassword = () => {
    this.setState(prevState => ({showPassword: !prevState.showPassword}))
  }

  onToggleShowConfirmPassword = () => {
    this.setState(prevState => ({
      showConfirmPassword: !prevState.showConfirmPassword,
    }))
  }

  submitForm = async event => {
    event.preventDefault()
    const {name, username, password, confirmPassword} = this.state
    const registerDetails = {name, username, password}
    const url = 'https://pulsechat-backend-p3tc.onrender.com/user/register'

    if (password !== confirmPassword) {
      this.setState({
        showSubmitError: true,
        errorMsg: 'Passwords do not match',
      })
      return
    }

    this.setState({showSubmitError: false, errorMsg: ''})
    console.log('Form Submitted:', {name, username, password})
    const options = {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(registerDetails)
    }

    try {
      const response = await fetch(url, options)
      const data = await response.text()
      console.log('Backend Response:', data)

      if (response.ok) {
        const {history} = this.props
        history.replace('/login')
      } else {
        this.setState({
          showSubmitError: true,
          errorMsg: data,
        })
      }
    } catch (error) {
      this.setState({
        showSubmitError: true,
        errorMsg: 'Backend server is not running on port 5000',
      })
    }
  }

  render() {
    const {
      name,
      username,
      password,
      confirmPassword,
      showPassword,
      showConfirmPassword,
      showSubmitError,
      errorMsg,
    } = this.state

    const jwtToken = Cookies.get('jwt_token')
    if (jwtToken !== undefined) {
      return <Redirect to="/" />
    }

    return (
      <div className="register-bg-container">
        <div className="register-card-container">
          <div className="register-brand-section">
            <h1 className="brand-title">ChatApp</h1>
            <p className="brand-subtitle">
              Connect with your friends in real-time. Fast, simple, and secure.
            </p>
          </div>

          <form className="register-form-container" onSubmit={this.submitForm}>
            <h2 className="form-heading">Create Account</h2>

            <div className="input-group">
              <label className="input-label" htmlFor="name">
                NAME
              </label>
              <input
                type="text"
                id="name"
                className="input-field"
                value={name}
                onChange={this.onChangeName}
                placeholder="Enter Name"
                required
              />
            </div>

            <div className="input-group">
              <label className="input-label" htmlFor="username">
                USERNAME
              </label>
              <input
                type="text"
                id="username"
                className="input-field"
                value={username}
                onChange={this.onChangeUsername}
                placeholder="Enter username"
                required
              />
            </div>

            <div className="input-group">
              <label className="input-label" htmlFor="password">
                PASSWORD
              </label>
              <div className="password-input-wrapper">
                <input
                  type={showPassword ? 'text' : 'password'}
                  id="password"
                  className="password-input-field"
                  value={password}
                  onChange={this.onChangePassword}
                  placeholder="Enter password"
                  required
                />
                <button
                  type="button"
                  className="eye-icon-button"
                  onClick={this.onToggleShowPassword}
                >
                  {showPassword ? (
                    <AiOutlineEyeInvisible size={20} />
                  ) : (
                    <AiOutlineEye size={20} />
                  )}
                </button>
              </div>
            </div>

            <div className="input-group">
              <label className="input-label" htmlFor="confirmPassword">
                CONFIRM PASSWORD
              </label>
              <div className="password-input-wrapper">
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  id="confirmPassword"
                  className="password-input-field"
                  value={confirmPassword}
                  onChange={this.onChangeConfirmPassword}
                  placeholder="Re-enter password"
                  required
                />
                <button
                  type="button"
                  className="eye-icon-button"
                  onClick={this.onToggleShowConfirmPassword}
                >
                  {showConfirmPassword ? (
                    <AiOutlineEyeInvisible size={20} />
                  ) : (
                    <AiOutlineEye size={20} />
                  )}
                </button>
              </div>
            </div>

            <button type="submit" className="register-button">
              Sign Up
            </button>

            {showSubmitError && <p className="error-message">*{errorMsg}</p>}

            <p className="login-redirect-text">
              Already have an account?{' '}
              <Link to="/login" className="login-link">
                Login here
              </Link>
            </p>
          </form>
        </div>
      </div>
    )
  }
}

export default RegisterForm