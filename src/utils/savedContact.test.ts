import { loadContact, saveContact } from './savedContact'

describe('savedContact', () => {
  beforeEach(() => localStorage.clear())

  it('returns what was saved', () => {
    saveContact({ first_name: 'Ana', last_name: 'Li', email: 'ana@gmail.com', phone: '4165550123' })
    expect(loadContact()).toEqual({ first_name: 'Ana', last_name: 'Li', email: 'ana@gmail.com', phone: '4165550123' })
  })

  it('returns null when nothing or junk is stored', () => {
    expect(loadContact()).toBeNull()
    localStorage.setItem('pc_contact', '{not json')
    expect(loadContact()).toBeNull()
  })

  it('drops non-string fields', () => {
    localStorage.setItem('pc_contact', JSON.stringify({ first_name: 'Ana', email: 5 }))
    expect(loadContact()).toEqual({ first_name: 'Ana', last_name: '', email: '', phone: '' })
  })
})
