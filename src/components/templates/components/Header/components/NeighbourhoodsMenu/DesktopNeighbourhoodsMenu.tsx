'use client'

import { type KeyboardEvent, type MouseEvent, useRef, useState } from 'react'
import NextLink from 'next/link'
import { usePathname } from 'next/navigation'

import ChevronLeftIcon from '@mui/icons-material/ChevronLeft'
import ExpandMoreIcon from '@mui/icons-material/ExpandMore'
import {
  Box,
  Button,
  Divider,
  MenuItem,
  MenuList,
  Paper,
  Popover
} from '@mui/material'

import {
  cities,
  isWithin,
  type NavLink,
  torontoAll,
  torontoDistricts
} from './links'

const SUBMENU_ID = 'neighbourhoods-toronto-submenu'

const itemSx = { py: 0.75, '&.Mui-selected': { color: 'primary.main' } }

// Desktop "Neighbourhoods" dropdown. Kept mounted and rendered in place (no
// portal) so all 27 links are plain <a href> tags in the server HTML.
const DesktopNeighbourhoodsMenu = () => {
  const pathname = usePathname()
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null)
  const [subOpen, setSubOpen] = useState(false)
  const [subTop, setSubTop] = useState(0)
  const torontoRef = useRef<HTMLLIElement>(null)
  const subListRef = useRef<HTMLUListElement>(null)
  const open = Boolean(anchorEl)

  const close = () => {
    setSubOpen(false)
    setAnchorEl(null)
  }

  const openSub = (focusFirst = false) => {
    setSubTop(torontoRef.current?.offsetTop ?? 0)
    setSubOpen(true)
    if (focusFirst) {
      requestAnimationFrame(() =>
        subListRef.current
          ?.querySelector<HTMLElement>('[role="menuitem"]')
          ?.focus()
      )
    }
  }

  const closeSub = () => {
    setSubOpen(false)
    torontoRef.current?.focus()
  }

  const onMainKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Tab') {
      e.preventDefault()
      close()
    }
  }

  const onTorontoKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault()
      openSub(true)
    }
  }

  // Keys inside the submenu must not reach the main list's handler, which
  // would move focus a second time.
  const onSubKeyDown = (e: KeyboardEvent) => {
    e.stopPropagation()
    if (e.key === 'Escape' || e.key === 'ArrowRight') {
      e.preventDefault()
      closeSub()
    } else if (e.key === 'Tab') {
      e.preventDefault()
      close()
    }
  }

  const link = (
    { label, href }: NavLink,
    selected: boolean,
    onMouseEnter?: () => void
  ) => (
    <MenuItem
      key={href}
      component={NextLink}
      href={href}
      selected={selected}
      aria-current={pathname === href ? 'page' : undefined}
      onClick={close}
      onMouseEnter={onMouseEnter}
      sx={itemSx}
    >
      {label}
    </MenuItem>
  )

  const inToronto = isWithin(pathname, torontoAll.href)

  return (
    <Box
      component="nav"
      aria-label="Neighbourhoods"
      sx={{ display: { xs: 'none', md: 'flex' } }}
    >
      <Button
        variant="outlined"
        id="neighbourhoods-button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls="neighbourhoods-menu"
        endIcon={<ExpandMoreIcon />}
        onClick={(e: MouseEvent<HTMLElement>) => setAnchorEl(e.currentTarget)}
        sx={{ whiteSpace: 'nowrap', minWidth: 0 }}
      >
        Neighbourhoods
      </Button>
      <Popover
        open={open}
        anchorEl={anchorEl}
        onClose={close}
        keepMounted
        disablePortal
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        slotProps={{
          paper: {
            onMouseLeave: () => setSubOpen(false),
            sx: {
              mt: 0.5,
              minWidth: 200,
              overflow: 'visible',
              maxHeight: 'none'
            }
          }
        }}
      >
        <MenuList
          id="neighbourhoods-menu"
          aria-labelledby="neighbourhoods-button"
          autoFocusItem={open}
          onKeyDown={onMainKeyDown}
          dense
        >
          <MenuItem
            ref={torontoRef}
            aria-haspopup="menu"
            aria-expanded={subOpen}
            aria-controls={SUBMENU_ID}
            selected={inToronto}
            onMouseEnter={() => openSub()}
            onClick={(e) => openSub(e.detail === 0)}
            onKeyDown={onTorontoKeyDown}
            sx={{ ...itemSx, pl: 1, fontWeight: 600 }}
          >
            <ChevronLeftIcon
              fontSize="small"
              sx={{ mr: 0.5, color: 'text.secondary' }}
            />
            Toronto
          </MenuItem>
          <Divider />
          {cities.map((c) =>
            link(c, isWithin(pathname, c.href), () => setSubOpen(false))
          )}
        </MenuList>

        <Paper
          elevation={8}
          onKeyDown={onSubKeyDown}
          sx={{
            display: subOpen ? 'block' : 'none',
            position: 'absolute',
            right: '100%',
            top: subTop - 8,
            minWidth: 200
          }}
        >
          <MenuList id={SUBMENU_ID} ref={subListRef} aria-label="Toronto" dense>
            {link(torontoAll, pathname === torontoAll.href)}
            <Divider />
            {torontoDistricts.map((d) => link(d, isWithin(pathname, d.href)))}
          </MenuList>
        </Paper>
      </Popover>
    </Box>
  )
}

export default DesktopNeighbourhoodsMenu
