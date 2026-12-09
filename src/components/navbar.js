import { useState, useEffect, forwardRef } from 'react'
import { HamburgerIcon } from "@chakra-ui/icons"
import {
    Button,
    Container,
    Box,
    Link,
    Flex,
    Menu,
    MenuItem,
    MenuList,
    MenuButton,
    IconButton,
    useColorModeValue
} from "@chakra-ui/react"

import Logo from "./logo"
import NextLink  from "next/link"
import ThemeToggleButton from './theme-toggle-button'
import LoginModal from './sessions/login-modal'
import useAuthStore from './sessions/auth-store'
import axios from "axios";
axios.defaults.withCredentials = true;

const LinkItem = ({ href = "", path, children, ...props}) => {
    const active = path === href
    const inactiveColor = useColorModeValue("gray200", "whiteAlpha.900")
    return (
            <Link
                as={NextLink}
                href={href}
                p={2}
                bg={active ? "glassTeal": undefined }
                color={active ? "#202023": inactiveColor}
                {...props}
            >
                {children}
            </Link>
    )
}

const MenuLink = forwardRef((props, ref) => (
    <Link ref={ref} as={NextLink} {...props} />
  ))

const Navbar = props => {

    const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
    const [loginError, setLoginError] = useState('');
    const { isLoggedIn, login, logout, refresh } = useAuthStore();
    useEffect(() => { refresh(); }, [refresh]);

    const handleLogin = async (username, password) => {
      try {
        const response = await axios.post('/api/session/login', { username, password });
        setLoginError('');
        login(response.data.username);
        setIsLoginModalOpen(false);
      } catch (error) {
        setLoginError('Unable to sign in. Check your credentials and try again.');
      }
    };
    const handleLogout = async () => {
      try { await axios.post('/api/session/logout'); logout(); }
      catch { console.error('Logout failed'); }
    };

    const { path } = props.path

    return (
        <Box
            position="fixed"
            as="nav"
            w="100%"
            bg={useColorModeValue("#ffffff40", "#20202380")}
            style={{backdropFilter:"blur(10px)"}}
            zIndex={1}
        >
            <Container 
                display="flex" 
                p={2} 
                maxW="container.md" 
                wrap="wrap"
                align="center"
                justify="space-between"
            >            
                <Flex align="left" mr={5}>
                    <Flex as="h1" size="lg" letterSpacing={"tighter"}>
                        <Logo/>
                        <ThemeToggleButton/>
                    </Flex>
                </Flex>

                <Box flex={1} align="right">
                    <Flex 
                        direction={{base:"column", md:"row"}}
                        display={{base:"none", md:"flex"}}
                        width={{base:"full", md: "auto"}}
                        justifyContent="flex-end"
                        flexGrow={1}
                        mt={{base: 4, md: 0}}
                    >
                        <LinkItem href="/overview" path={path}>
                            Overview
                        </LinkItem>
                        <LinkItem href="/details" path={path}>
                            Details
                        </LinkItem>
                        <LinkItem href="/about" path={path}>
                            About
                        </LinkItem>
                        {!isLoggedIn ? (
                            <Button variant="ghost" onClick={() => setIsLoginModalOpen(true)}>
                                Login
                            </Button>
                            ) : (
                            <Button variant="ghost" onClick={handleLogout}>
                                Logout
                            </Button>
                        )}

                    </Flex>

                    <Box ml={2} display={{base: 'block', md:'none'}} flexShrink={0}>
                        <Menu id="navbar-menu">
                            <MenuButton 
                                as={IconButton} 
                                icon={<HamburgerIcon/>} 
                                variant="outline" 
                                aria-label="Options"
                            />
                            <MenuList>
                                <MenuItem as={MenuLink} href="/overview">Overview</MenuItem>
                                <MenuItem as={MenuLink} href="/details">Details</MenuItem>
                                <MenuItem as={MenuLink} href="/about">About</MenuItem>
                                {!isLoggedIn ? (
                                    <MenuItem onClick={() => setIsLoginModalOpen(true)}>
                                        Login
                                    </MenuItem>
                                    ) : (
                                    <MenuItem onClick={handleLogout}>
                                        Logout
                                    </MenuItem>
                                )}
                                {isLoggedIn && (
                                    <MenuItem  href="/manage"as={MenuLink}>Manage Account</MenuItem>
                                )} 
                            </MenuList>
                        </Menu>
                    </Box>

                    <LoginModal
                        isOpen={isLoginModalOpen}
                        onClose={() => setIsLoginModalOpen(false)}
                        onLogin={handleLogin}
                        error={loginError}
                    />
                </Box>
            </Container>
        </Box>
    )
}

export default Navbar;