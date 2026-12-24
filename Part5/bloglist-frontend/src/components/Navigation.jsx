import { Link } from 'react-router-dom'
import styled from 'styled-components'

const NavBar = styled.nav`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding: 0.75rem 1.25rem;
  margin-bottom: 1.5rem;
  background-color: #1e293b;
  color: #f8fafc;
  border-radius: 8px;
`

const NavLinks = styled.div`
  display: flex;
  align-items: center;
  gap: 1rem;
`

const NavLink = styled(Link)`
  color: #e2e8f0;
  text-decoration: none;
  font-weight: 500;
  padding: 0.25rem 0.5rem;
  border-radius: 4px;

  &:hover {
    background-color: #334155;
    color: #ffffff;
  }
`

const UserArea = styled.div`
  display: flex;
  align-items: center;
  gap: 0.75rem;
  font-size: 0.9rem;
`

const NavButton = styled.button`
  background-color: #3b82f6;
  color: #ffffff;
  border: none;
  border-radius: 4px;
  padding: 0.35rem 0.75rem;
  font-size: 0.875rem;
  font-weight: 500;
  cursor: pointer;

  &:hover {
    background-color: #2563eb;
  }
`

const Navigation = ({ user, handleLogout }) => (
  <NavBar>
    <NavLinks>
      <NavLink to="/">Blog App</NavLink>
      {user && <NavLink to="/create">create new</NavLink>}
    </NavLinks>
    <UserArea>
      {user ? (
        <>
          <span>{user.name} logged in</span>
          <NavButton type="button" onClick={handleLogout}>logout</NavButton>
        </>
      ) : (
        <NavLink to="/login">login</NavLink>
      )}
    </UserArea>
  </NavBar>
)

export default Navigation
