export interface ICreateContactData {
  name: string
  email: string
  cpf?: string | null
  phone: string
  cep: string
  street: string
  number: string
  complement?: string | null
  neighborhood: string
  city: string
  state: string
}

export interface IUpdateContactData {
  name?: string
  email?: string
  cpf?: string | null
  phone?: string
  cep?: string
  street?: string
  number?: string
  complement?: string | null
  neighborhood?: string
  city?: string
  state?: string
}
