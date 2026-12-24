import styled from 'styled-components'

const Banner = styled.div`
  padding: 0.75rem 1rem;
  margin-bottom: 1rem;
  border-radius: 6px;
  font-size: 0.95rem;
  font-weight: 500;
  color: ${({ $type }) => ($type === 'error' ? '#842029' : '#0f5132')};
  background-color: ${({ $type }) => ($type === 'error' ? '#f8d7da' : '#d1e7dd')};
  border: 1px solid ${({ $type }) => ($type === 'error' ? '#f5c2c7' : '#badbcc')};
`

const Notification = ({ message, type }) => {
  if (message === null) {
    return null
  }

  return (
    <Banner $type={type} className={type === 'error' ? 'error' : 'success'} role="alert">
      {message}
    </Banner>
  )
}

export default Notification
