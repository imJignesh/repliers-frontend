'use client'

import { useState } from 'react'

import CloseIcon from '@mui/icons-material/Close'
import SearchIcon from '@mui/icons-material/Search'
import {
  AppBar,
  Box,
  Collapse,
  Container,
  IconButton,
  Stack
} from '@mui/material'

import { useFeatures } from 'providers/FeaturesProvider'

import { DesktopNeighbourhoodsMenu } from './components/NeighbourhoodsMenu'
import {
  Autosuggestion,
  AutosuggestionContainer,
  Logo,
  MobileMenu,
  ToolbarMenu
} from './components'

const Header = () => {
  const features = useFeatures()
  const [openSearch, setOpenSearch] = useState(false)

  return (
    <>
      {/* Header AppBar */}
      <Box sx={{ height: { xs: openSearch ? 160 : 64, sm: 72 } }}>
        <AppBar
          sx={{
            zIndex: 'modal',
            position: 'fixed',
            bgcolor: 'background.paper',
            color: 'text.primary'
          }}
        >
          <Container
            maxWidth="lg"
            sx={{ py: { xs: 1, sm: 1.5 }, px: { xs: 2, sm: 3 } }}
          >
            <Stack
              spacing={2}
              width="100%"
              height={48}
              direction="row"
              alignItems="center"
              justifyContent="space-between"
            >
              <Logo />

              {/* Desktop Search */}
              {features.search && (
                <Box sx={{ display: { xs: 'none', md: 'block' }, flex: 1 }}>
                  <AutosuggestionContainer>
                    <Autosuggestion />
                  </AutosuggestionContainer>
                </Box>
              )}

              <Stack direction="row" alignItems="center" spacing={1}>
                {/* Mobile Search Toggle Icon */}
                {features.search && (
                  <IconButton
                    aria-label={openSearch ? 'Close search' : 'Open search'}
                    onClick={() => setOpenSearch(!openSearch)}
                    sx={{ display: { xs: 'flex', md: 'none' } }}
                  >
                    {openSearch ? <CloseIcon /> : <SearchIcon />}
                  </IconButton>
                )}

                {/* Toolbar menu (audit 4 T13: inside a nav landmark) */}
                <Box
                  component="nav"
                  aria-label="Main"
                  sx={{ display: { xs: 'none', md: 'flex' } }}
                >
                  <ToolbarMenu sx={{ display: 'flex' }} />
                </Box>

                {/* Desktop Neighbourhoods menu: Toronto + districts, then cities */}
                <DesktopNeighbourhoodsMenu />

                {/* Mobile menu icon */}
                <Box
                  sx={{
                    textAlign: 'right',
                    display: { xs: 'block', md: 'none' }
                  }}
                >
                  <MobileMenu />
                </Box>
              </Stack>
            </Stack>

            {/* Mobile Search Input */}
            {features.search && (
              <Collapse in={openSearch} sx={{ display: { md: 'none' } }}>
                <Box sx={{ pt: 1, pb: 1 }}>
                  <AutosuggestionContainer>
                    <Autosuggestion />
                  </AutosuggestionContainer>
                </Box>
              </Collapse>
            )}
          </Container>
        </AppBar>
      </Box>
    </>
  )
}

export default Header
