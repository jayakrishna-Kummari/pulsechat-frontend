import {Component} from 'react'
import {withRouter} from 'react-router-dom'
import Cookies from 'js-cookie'
import {io} from 'socket.io-client'
import {BsArrowLeft, BsSend, BsChatDots, BsBoxArrowRight} from 'react-icons/bs'
import './index.css'

const API_URL = 'https://pulsechat-backend-p3tc.onrender.com'

class Home extends Component {
  state = {
    usersList: [],
    activeUser: null, // Select చేసిన contact object
    messagesList: [],
    messageInput: '',
    onlineUsers: [],
    isLoadingUsers: true,
  }

  componentDidMount() {
    this.getUsersList()
    this.connectSocket()
  }

  componentWillUnmount() {
    if (this.socket) {
      this.socket.disconnect()
    }
  }

  // 1. Socket.IO Connection & Real-time Listeners
  connectSocket = () => {
    const token = Cookies.get('jwt_token')
    this.socket = io(API_URL, {
      auth: {token},
    })

    // Online users list update
    this.socket.on('online_users', onlineIds => {
      this.setState({onlineUsers: onlineIds})
    })

    // కొత్తగా message వచ్చినప్పుడు
    this.socket.on('receive_message', newMessage => {
      const {activeUser} = this.state
      if (
        activeUser &&
        (newMessage.sender_id === activeUser.id ||
          newMessage.receiver_id === activeUser.id)
      ) {
        this.setState(prevState => ({
          messagesList: [...prevState.messagesList, newMessage],
        }))
      }
    })

    // కొత్త user register అయినప్పుడు sidebar లో వెంటనే కనిపించడానికి
    this.socket.on('new_user_registered', newUser => {
      this.setState(prevState => ({
        usersList: [...prevState.usersList, newUser],
      }))
    })
  }

  // 2. Fetch Registered Users (GET /users)
  getUsersList = async () => {
    const token = Cookies.get('jwt_token')
    const options = {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }

    try {
      const response = await fetch(`${API_URL}/users`, options)
      if (response.ok) {
        const data = await response.json()
        this.setState({usersList: data, isLoadingUsers: false})
      }
    } catch (error) {
      console.error('Error fetching users:', error)
      this.setState({isLoadingUsers: false})
    }
  }

  // 3. ఒక Contact మీద క్లిక్ చేసినప్పుడు పాత messages తెచ్చుకోవడం
  onSelectUser = async user => {
    this.setState({activeUser: user, messagesList: []})
    const token = Cookies.get('jwt_token')

    try {
      const response = await fetch(`${API_URL}/messages/${user.id}`, {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })
      if (response.ok) {
        const history = await response.json()
        this.setState({messagesList: history})
        console.log('Backend History:', history)
      }
    } catch (error) {
      console.error('Error fetching chat history:', error)
    }
  }

  // 4. Mobile view లో '<' back arrow నొక్కినప్పుడు
  onBackToContacts = () => {
    this.setState({activeUser: null})
  }

  // 5. Message పంపడం
  onSendMessage = event => {
    event.preventDefault()
    const {messageInput, activeUser} = this.state
    if (messageInput.trim() === '' || !activeUser) return

    const messagePayload = {
      receiver_id: activeUser.id,
      content: messageInput.trim(),
    }

    // Socket ద్వారా backend కి పంపడం
    this.socket.emit('send_message', messagePayload)

    // UI లో వెంటనే మన message కనిపించడానికి optimistic update
    const localMsg = {
      id: Date.now(),
      receiver_id: activeUser.id,
      content: messageInput.trim(),
      isOwn: true,
    }

    this.setState(prevState => ({
      messagesList: [...prevState.messagesList, localMsg],
      messageInput: '',
    }))
  }

  // 6. Logout
  onClickLogout = () => {
    const {history} = this.props
    Cookies.remove('jwt_token')
    if (this.socket) {
      this.socket.disconnect()
    }
    history.replace('/login')
  }

  renderSidebar = () => {
    const {usersList, activeUser, onlineUsers, isLoadingUsers} = this.state
    const sidebarMobileClass = activeUser ? 'hide-on-mobile' : ''

    return (
      <div className={`sidebar-container ${sidebarMobileClass}`}>
        <div className="sidebar-header">
          <div className="brand-box">
            <BsChatDots className="brand-icon" />
            <h1 className="brand-title">PulseChat</h1>
          </div>
          <button
            type="button"
            className="logout-btn"
            onClick={this.onClickLogout}
            title="Logout"
          >
            <BsBoxArrowRight />
          </button>
        </div>

        <div className="contacts-list">
          {isLoadingUsers ? (
            <p className="status-text">Loading contacts...</p>
          ) : (
            usersList.map(user => {
              const isSelected = activeUser && activeUser.id === user.id
              const isOnline = onlineUsers.includes(user.id)

              return (
                <div
                  key={user.id}
                  className={`contact-item ${isSelected ? 'active-contact' : ''}`}
                  onClick={() => this.onSelectUser(user)}
                >
                  <div className="avatar-wrapper">
                    <div className="avatar-circle">
                      {user.username[0].toUpperCase()}
                    </div>
                    {isOnline && <span className="online-dot" />}
                  </div>
                  <div className="contact-info">
                    <p className="contact-name">{user.username}</p>
                    <p className="contact-status">
                      {isOnline ? 'Online' : 'Offline'}
                    </p>
                  </div>
                </div>
              )
            })
          )}
        </div>
      </div>
    )
  }

  renderChatWindow = () => {
    const {activeUser, messagesList, messageInput, onlineUsers} = this.state
    const chatMobileClass = activeUser ? '' : 'hide-on-mobile'

    if (!activeUser) {
      return (
        <div className={`chat-window empty-chat ${chatMobileClass}`}>
          <BsChatDots className="empty-icon" />
          <h2>Select a contact to start chatting</h2>
          <p>Your messages are fast and real-time.</p>
        </div>
      )
    }

    const isOnline = onlineUsers.includes(activeUser.id)

    return (
      <div className={`chat-window ${chatMobileClass}`}>
        {/* Chat Header */}
        <div className="chat-header">
          <button
            type="button"
            className="back-btn"
            onClick={this.onBackToContacts}
          >
            <BsArrowLeft />
          </button>
          <div className="avatar-circle small">
            {activeUser.username[0].toUpperCase()}
          </div>
          <div className="header-user-info">
            <h3 className="header-username">{activeUser.username}</h3>
            <span className="header-status">
              {isOnline ? 'Online' : 'Offline'}
            </span>
          </div>
        </div>

        {/* Messages Area */}
        <div className="messages-container">
          {messagesList.map(msg => {
            const isSentByMe = msg.isOwn || msg.receiver_id === activeUser.id
            return (
              <div
                key={msg.id}
                className={`message-bubble ${isSentByMe ? 'sent' : 'received'}`}
              >
                <p className="message-text">{msg.content}</p>
              </div>
            )
          })}
        </div>

        {/* Input Box */}
        <form className="message-input-form" onSubmit={this.onSendMessage}>
          <input
            type="text"
            className="message-input"
            placeholder="Type a message..."
            value={messageInput}
            onChange={e => this.setState({messageInput: e.target.value})}
          />
          <button type="submit" className="send-btn">
            <BsSend />
          </button>
        </form>
      </div>
    )
  }

  render() {
    return (
      <div className="home-main-container">
        {this.renderSidebar()}
        {this.renderChatWindow()}
      </div>
    )
  }
}

export default withRouter(Home)