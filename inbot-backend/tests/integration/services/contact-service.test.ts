import { ContactService } from '../../../src/services/contact-service'
import { createTestUser, resetDatabase, prisma } from '../../helpers/db'
import { contactFactory } from '../../helpers/factories'
import { User } from '@prisma/client'

describe('ContactService Integration Tests', () => {
  let contactService: ContactService
  let testUser: User
  let testUser2: User

  beforeAll(async () => {
    contactService = new ContactService()
  })

  beforeEach(async () => {
    await resetDatabase()
    testUser = await createTestUser({
      email: 'user1@test.com',
      fullName: 'User One',
    })
    testUser2 = await createTestUser({
      email: 'user2@test.com',
      fullName: 'User Two',
    })
  })

  describe('list()', () => {
    it('should return contacts ordered by name', async () => {
      await prisma.contact.create({
        data: contactFactory(testUser.id, {
          name: 'Zélia',
          email: 'zelia@test.com',
          cpf: '12345678901',
        }),
      })

      await prisma.contact.create({
        data: contactFactory(testUser.id, {
          name: 'Ana',
          email: 'ana@test.com',
          cpf: '98765432109',
        }),
      })

      const contacts = await contactService.list(testUser.id)

      expect(contacts).toHaveLength(2)
      expect(contacts[0].name).toBe('Ana')
      expect(contacts[1].name).toBe('Zélia')
    })

    it('should return only contacts from specified user', async () => {
      await prisma.contact.create({
        data: contactFactory(testUser.id, {
          name: 'Contact User 1',
          email: 'contact1@test.com',
          cpf: '12345678901',
        }),
      })

      await prisma.contact.create({
        data: contactFactory(testUser2.id, {
          name: 'Contact User 2',
          email: 'contact2@test.com',
          cpf: '98765432109',
        }),
      })

      const contacts = await contactService.list(testUser.id)

      expect(contacts).toHaveLength(1)
      expect(contacts[0].name).toBe('Contact User 1')
    })

    it('should return empty array when user has no contacts', async () => {
      const contacts = await contactService.list(testUser.id)

      expect(contacts).toHaveLength(0)
    })
  })

  describe('find()', () => {
    it('should find contact by id', async () => {
      const created = await prisma.contact.create({
        data: contactFactory(testUser.id, {
          name: 'Test Contact',
          email: 'test@test.com',
          cpf: '12345678901',
        }),
      })

      const contact = await contactService.find(testUser.id, created.id)

      expect(contact.id).toBe(created.id)
      expect(contact.name).toBe('Test Contact')
    })

    it('should throw error when contact not found', async () => {
      await expect(contactService.find(testUser.id, 9999)).rejects.toThrow(
        'Contato não encontrado'
      )
    })

    it('should throw error when contact belongs to another user', async () => {
      const created = await prisma.contact.create({
        data: contactFactory(testUser2.id, {
          name: 'Test Contact',
          email: 'test@test.com',
          cpf: '12345678901',
        }),
      })

      await expect(contactService.find(testUser.id, created.id)).rejects.toThrow(
        'Contato não encontrado'
      )
    })
  })

  describe('create()', () => {
    it('should create contact successfully', async () => {
      const contactData = {
        name: 'John Doe',
        email: 'john@test.com',
        cpf: '12345678901',
        phone: '11987654321',
        street: 'Rua Teste',
        number: '123',
        neighborhood: 'Bairro Teste',
        city: 'São Paulo',
        state: 'SP',
        cep: '01310-100',
      }

      const contact = await contactService.create(testUser.id, contactData)

      expect(contact.id).toBeDefined()
      expect(contact.name).toBe('John Doe')
      expect(contact.cpf).toBe('12345678901')
      expect(contact.userId).toBe(testUser.id)
    })

    it('should throw error when CPF already exists for same user', async () => {
      const contactData = {
        name: 'John Doe',
        email: 'john@test.com',
        cpf: '12345678901',
        phone: '11987654321',
        street: 'Rua Teste',
        number: '123',
        neighborhood: 'Bairro Teste',
        city: 'São Paulo',
        state: 'SP',
        cep: '01310-100',
      }

      await contactService.create(testUser.id, contactData)

      const contactData2 = {
        ...contactData,
        email: 'john2@test.com', // different email
      }

      await expect(contactService.create(testUser.id, contactData2)).rejects.toThrow(
        'CPF já cadastrado para este usuário'
      )
    })

    it('should allow same CPF for different users', async () => {
      const contactData = {
        name: 'John Doe',
        email: 'john@test.com',
        cpf: '12345678901',
        phone: '11987654321',
        street: 'Rua Teste',
        number: '123',
        neighborhood: 'Bairro Teste',
        city: 'São Paulo',
        state: 'SP',
        cep: '01310-100',
      }

      const contact1 = await contactService.create(testUser.id, contactData)

      const contactData2 = {
        ...contactData,
        email: 'john2@test.com', // different email
      }
      const contact2 = await contactService.create(testUser2.id, contactData2)

      expect(contact1.cpf).toBe(contact2.cpf)
      expect(contact1.userId).not.toBe(contact2.userId)
    })

    it('should create contact without CPF', async () => {
      const contactData = {
        name: 'Jane Doe',
        email: 'jane@test.com',
        phone: '11987654322',
        street: 'Rua Teste 2',
        number: '456',
        neighborhood: 'Bairro Teste 2',
        city: 'São Paulo',
        state: 'SP',
        cep: '01310-200',
      }

      const contact = await contactService.create(testUser.id, contactData)

      expect(contact.id).toBeDefined()
      expect(contact.cpf).toBeNull()
    })
  })

  describe('update()', () => {
    it('should update contact successfully', async () => {
      const created = await prisma.contact.create({
        data: contactFactory(testUser.id, {
          name: 'Old Name',
          email: 'old@test.com',
          cpf: '12345678901',
        }),
      })

      const updated = await contactService.update(testUser.id, created.id, {
        name: 'New Name',
        phone: '11999999999',
      })

      expect(updated.name).toBe('New Name')
      expect(updated.phone).toBe('11999999999')
      expect(updated.cpf).toBe('12345678901') // unchanged
    })

    it('should throw error when updating to existing CPF', async () => {
      await prisma.contact.create({
        data: contactFactory(testUser.id, {
          name: 'Contact 1',
          email: 'contact1@test.com',
          cpf: '12345678901',
        }),
      })

      const contact2 = await prisma.contact.create({
        data: contactFactory(testUser.id, {
          name: 'Contact 2',
          email: 'contact2@test.com',
          cpf: '98765432109',
        }),
      })

      await expect(
        contactService.update(testUser.id, contact2.id, {
          cpf: '12345678901',
        })
      ).rejects.toThrow('CPF já cadastrado para este usuário')
    })

    it('should allow updating other fields without changing CPF', async () => {
      const created = await prisma.contact.create({
        data: contactFactory(testUser.id, {
          name: 'Test',
          email: 'test@test.com',
          cpf: '12345678901',
        }),
      })

      const updated = await contactService.update(testUser.id, created.id, {
        name: 'Updated Name',
        cpf: '12345678901', // same CPF
      })

      expect(updated.name).toBe('Updated Name')
    })

    it('should throw error when contact not found', async () => {
      await expect(
        contactService.update(testUser.id, 9999, { name: 'New Name' })
      ).rejects.toThrow('Contato não encontrado')
    })
  })

  describe('delete()', () => {
    it('should delete contact successfully', async () => {
      const created = await prisma.contact.create({
        data: contactFactory(testUser.id, {
          name: 'To Delete',
          email: 'delete@test.com',
          cpf: '12345678901',
        }),
      })

      await contactService.delete(testUser.id, created.id)

      const contacts = await contactService.list(testUser.id)
      expect(contacts).toHaveLength(0)
    })

    it('should throw error when deleting non-existent contact', async () => {
      await expect(contactService.delete(testUser.id, 9999)).rejects.toThrow(
        'Contato não encontrado'
      )
    })

    it('should throw error when deleting contact from another user', async () => {
      const created = await prisma.contact.create({
        data: contactFactory(testUser2.id, {
          name: 'Contact',
          email: 'contact@test.com',
          cpf: '12345678901',
        }),
      })

      await expect(contactService.delete(testUser.id, created.id)).rejects.toThrow(
        'Contato não encontrado'
      )
    })
  })
})
