'use client'

import React, { useState } from 'react'
import dayjs, { type Dayjs } from 'dayjs'

import {
    Button,
    Stack,
    TextField,
    Box,
    MenuItem,
    Typography
} from '@mui/material'
import {
    DatePicker,
    LocalizationProvider,
    TimePicker
} from '@mui/x-date-pickers'
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs'

import Cookies from 'js-cookie'
import { useRouter } from 'next/navigation'
import { executeRecaptcha, preloadRecaptcha } from 'utils/recaptcha'
import { loadContact } from 'utils/savedContact'

import { APIContact } from 'services/API'
import { useProperty } from 'providers/PropertyProvider'
import { useUser } from 'providers/UserProvider'
import useSnackbar from 'hooks/useSnackbar'
import { extractErrorMessage } from 'utils/errors'
import { joinNonEmpty } from 'utils/strings'
import { validateEmail, validatePhone } from 'utils/validators'
import { RecaptchaNotice } from 'components/atoms'
import { formatPhoneNumber, formatPhoneNumberAsYouType, sanitizePhoneNumber } from 'utils/phone'



const getFormData = (profile: any) => {
    // Signed-in profile first, then what the visitor typed into the registration form on this device.
    const saved = loadContact()
    const phone = profile?.phone || saved?.phone
    return {
        first_name: profile?.fname || saved?.first_name || '',
        last_name: profile?.lname || saved?.last_name || '',
        email: profile?.email || saved?.email || '',
        phone: phone ? formatPhoneNumber(phone) : '',
        date: dayjs().add(1, 'day'),
        time: dayjs().hour(12).minute(0),
        is_open: false,
        hp_website: '' // Honeypot field
    }
}

const AppointmentForm = () => {
    const { profile } = useUser()
    const router = useRouter()
    const { showSnackbar } = useSnackbar()
    const [loading, setLoading] = useState(false)
    const [formTouched, setFormTouched] = useState(false)
    const [values, setValues] = useState(getFormData(profile))

    const { property } = useProperty()
    const { address, mlsNumber, listPrice } = property

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target
        setValues({ ...values, [name]: value })
    }

    const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const phone = formatPhoneNumberAsYouType(e.target.value, values.phone)
        setValues({ ...values, phone })
    }

    const toggleIsOpen = () => {
        setValues({ ...values, is_open: !values.is_open })
    }

    const validFirstName = values.first_name && values.first_name.length <= 70
    const validLastName = values.last_name && values.last_name.length <= 70
    const validPhone = validatePhone(values.phone)
    const validEmail = validateEmail(values.email)

    const validDate = values.is_open || (values.date && (values.date.isAfter(dayjs(), 'day') || values.date.isSame(dayjs().add(1, 'day'), 'day')))
    const validTime = values.is_open || (values.time && values.time.hour() >= 9 && values.time.hour() <= 19)

    const formValid = validFirstName && validLastName && validPhone && validEmail && validDate && validTime;

    // When the contact details are already known and valid, show them as one line instead of four fields,
    // so booking right after registering is a single click. "Change" (or an invalid value) shows the fields.
    const [editContact, setEditContact] = useState(
        () => !(validFirstName && validLastName && validPhone && validEmail)
    )
    const showContactFields = editContact || (formTouched && !(validFirstName && validLastName && validPhone && validEmail))

    const handleSubmit = async () => {
        if (values.hp_website) {
            console.warn('Bot detected via honeypot')
            return // Skip submission for bots
        }
        if (loading) return // already submitting: never send twice
        setFormTouched(true)
        if (!formValid) return
        setLoading(true)
        // Audit R09: one try/catch/finally around CAPTCHA, preparation and
        // submission, so any failure shows an error and re-enables the form.
        try {
            const recaptcha_token = await executeRecaptcha('appointment_submission')

            const { first_name, last_name, email, phone, date, time, is_open } = values
            const currentUrl = typeof window !== 'undefined' ? window.location.href : ''

            const appointmentDate = is_open ? "I'm Open" : date.format('YYYY-MM-DD')
            const appointmentTime = is_open ? "I'm Open" : time.format('HH:mm')


            await APIContact.captureAppointment({
                first_name,
                last_name,
                email,
                phone: sanitizePhoneNumber(phone),
                url: currentUrl,
                mls_number: mlsNumber,
                appointment_date: appointmentDate,
                appointment_time: appointmentTime,
                listing_price: listPrice,
                price: listPrice,
                listing_neighbourhood: address?.neighborhood,
                listing_city: address?.city,
                mls_municipality: address?.district || address?.city,
                postal_code: address?.zip,
                contact_source: joinNonEmpty([address?.streetNumber, address?.streetName]),
                beds: property?.details?.numBedrooms,
                baths: property?.details?.numBathrooms,
                recaptcha_token
            })
            Cookies.set('rauthenticated', 'true', { expires: 365 })
            showSnackbar('Appointment booked successfully!', 'success')
            router.refresh()
        } catch (e) {
            showSnackbar(extractErrorMessage(e), 'error')
        } finally {
            setLoading(false)
            setFormTouched(false)
        }
    }

    return (
        <form onFocusCapture={preloadRecaptcha} onSubmit={(e) => { e.preventDefault(); handleSubmit() }} autoComplete="off">
            <input type="hidden" name="price" value={listPrice || ''} />
            <input type="hidden" name="mls_municipality" value={address?.district || address?.city || ''} />
            <input type="hidden" name="postal_code" value={address?.zip || ''} />
            <input type="hidden" name="contact_source" value={joinNonEmpty([address?.streetNumber, address?.streetName]) || ''} />
            <input type="hidden" name="beds" value={property?.details?.numBedrooms || ''} />
            <input type="hidden" name="baths" value={property?.details?.numBathrooms || ''} />
            <input type="hidden" name="neighbourhood" value={address?.neighborhood || ''} />
            <LocalizationProvider dateAdapter={AdapterDayjs}>
                <Stack spacing={2}>

                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                        {!values.is_open && (
                            <Stack direction="column" spacing={2}>
                                <DatePicker
                                    label="Date"
                                    minDate={dayjs().add(1, 'day')}
                                    value={values.date}
                                    slotProps={{ textField: { size: 'small', fullWidth: true } }}
                                    onChange={(newValue) => setValues({ ...values, date: newValue as Dayjs })}
                                />
                                <TextField
                                    select
                                    label="Time"
                                    size="small"
                                    fullWidth
                                    value={values.time.format('HH:mm')}
                                    onChange={(e) => {
                                        const [hours, minutes] = e.target.value.split(':').map(Number)
                                        setValues({ ...values, time: dayjs().hour(hours).minute(minutes) })
                                    }}
                                >
                                    {Array.from({ length: 21 }).map((_, i) => {
                                        const hour = 9 + Math.floor(i / 2)
                                        const minute = (i % 2) * 30
                                        const timeLabel = dayjs().hour(hour).minute(minute).format('hh:mm A')
                                        const timeValue = dayjs().hour(hour).minute(minute).format('HH:mm')
                                        return (
                                            <MenuItem key={timeValue} value={timeValue}>
                                                {timeLabel}
                                            </MenuItem>
                                        )
                                    })}
                                </TextField>
                            </Stack>
                        )}
                        {values.is_open && (
                            <TextField
                                fullWidth
                                size="small"
                                disabled
                                value="I'm Open"
                                label="Time-Date Selection"
                            />
                        )}
                        <Button
                            fullWidth
                            variant={values.is_open ? 'contained' : 'outlined'}
                            size="small"
                            color="primary"
                            onClick={toggleIsOpen}
                        >
                            {values.is_open ? "Change Date/Time" : "I'm Open"}
                        </Button>
                    </Box>

                    {showContactFields ? (
                        <>
                            <TextField
                                fullWidth
                                name="first_name"
                                label="First Name"
                                value={values.first_name}
                                onChange={handleInputChange}
                                error={formTouched && !validFirstName}
                                helperText={formTouched && !validFirstName ? 'Required' : ''}
                            />
                            <TextField
                                fullWidth
                                name="last_name"
                                label="Last Name"
                                value={values.last_name}
                                onChange={handleInputChange}
                                error={formTouched && !validLastName}
                                helperText={formTouched && !validLastName ? 'Required' : ''}
                            />
                            <TextField
                                fullWidth
                                name="email"
                                type="email"
                                label="Email"
                                value={values.email}
                                onChange={handleInputChange}
                                error={formTouched && !validEmail}
                                helperText={formTouched && !validEmail ? 'Invalid email' : ''}
                            />
                            <TextField
                                fullWidth
                                type="tel"
                                name="phone"
                                label="Phone"
                                placeholder="+1 (555) 555-1234"
                                value={values.phone}
                                onChange={handlePhoneChange}
                                error={formTouched && !validPhone}
                                helperText={formTouched && !validPhone ? 'Required' : ''}
                            />
                        </>
                    ) : (
                        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1 }}>
                            <Typography variant="body2" color="text.secondary" sx={{ minWidth: 0, overflowWrap: 'anywhere' }}>
                                Booking as <strong>{joinNonEmpty([values.first_name, values.last_name], ' ')}</strong>
                                <br />
                                {values.email} · {values.phone}
                            </Typography>
                            <Button size="small" onClick={() => setEditContact(true)} aria-label="Change your contact details">
                                Change
                            </Button>
                        </Box>
                    )}

                    <TextField
                        name="hp_website"
                        fullWidth
                        sx={{ display: 'none' }}
                        value={values.hp_website}
                        onChange={handleInputChange}
                        autoComplete="off"
                    />
                    <Button
                        fullWidth
                        size="large"
                        loading={loading}
                        variant="contained"
                        onClick={handleSubmit}
                    >
                        Book a Viewing
                    </Button>
                    <RecaptchaNotice />



                </Stack>
            </LocalizationProvider>
        </form>
    )
}

export default AppointmentForm
