'use client'

import { useState } from 'react'
import NextLink from 'next/link'
import { usePathname } from 'next/navigation'

import ExpandLessIcon from '@mui/icons-material/ExpandLess'
import ExpandMoreIcon from '@mui/icons-material/ExpandMore'
import {
  Button,
  Collapse,
  Divider,
  List,
  ListItemButton,
  ListItemText
} from '@mui/material'

import {
  cities,
  isWithin,
  type NavLink,
  torontoAll,
  torontoDistricts
} from './links'

// Phone: "Neighbourhoods" expands in the drawer; "Toronto" expands inside it.
const MobileNeighbourhoods = ({ onNavigate }: { onNavigate: () => void }) => {
  const pathname = usePathname()
  const inToronto = isWithin(pathname, torontoAll.href)
  const [open, setOpen] = useState(false)
  const [torontoOpen, setTorontoOpen] = useState(inToronto)

  const row = ({ label, href }: NavLink, selected: boolean, indent = false) => (
    <ListItemButton
      key={href}
      component={NextLink}
      href={href}
      selected={selected}
      aria-current={pathname === href ? 'page' : undefined}
      onClick={onNavigate}
      sx={{ pl: indent ? 4 : 2, '&.Mui-selected': { color: 'primary.main' } }}
    >
      <ListItemText primary={label} />
    </ListItemButton>
  )

  return (
    <>
      <Button
        variant="outlined"
        aria-expanded={open}
        aria-controls="mobile-neighbourhoods"
        endIcon={open ? <ExpandLessIcon /> : <ExpandMoreIcon />}
        onClick={() => setOpen((s) => !s)}
        sx={{ justifyContent: 'center' }}
      >
        Neighbourhoods
      </Button>
      <Collapse in={open} timeout="auto" id="mobile-neighbourhoods">
        <List component="nav" aria-label="Neighbourhoods" disablePadding>
          <ListItemButton
            aria-expanded={torontoOpen}
            aria-controls="mobile-neighbourhoods-toronto"
            selected={inToronto}
            onClick={() => setTorontoOpen((s) => !s)}
            sx={{ '&.Mui-selected': { color: 'primary.main' } }}
          >
            <ListItemText
              primary="Toronto"
              primaryTypographyProps={{ fontWeight: 600 }}
            />
            {torontoOpen ? <ExpandLessIcon /> : <ExpandMoreIcon />}
          </ListItemButton>
          <Collapse
            in={torontoOpen}
            timeout="auto"
            id="mobile-neighbourhoods-toronto"
          >
            <List disablePadding>
              {row(torontoAll, pathname === torontoAll.href, true)}
              {torontoDistricts.map((d) =>
                row(d, isWithin(pathname, d.href), true)
              )}
            </List>
          </Collapse>
          <Divider />
          {cities.map((c) => row(c, isWithin(pathname, c.href)))}
        </List>
      </Collapse>
    </>
  )
}

export default MobileNeighbourhoods
