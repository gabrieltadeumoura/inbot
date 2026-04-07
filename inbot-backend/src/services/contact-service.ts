import type { Contact } from '@prisma/client'
import { prisma } from '../lib/prisma'
import { ICreateContactData, IUpdateContactData } from '../types/contact'

type PrismaLikeError = {
  code?: string
}

export class ContactService {
  async list(userId: number): Promise<Contact[]> {
    return prisma.contact.findMany({
      where: { userId },
      orderBy: { name: 'asc' },
    })
  }

  async find(userId: number, contactId: number): Promise<Contact> {
    const contact = await prisma.contact.findFirst({
      where: {
        id: contactId,
        userId,
      },
    })

    if (!contact) {
      throw new Error('Contato não encontrado')
    }

    return contact
  }

  async create(userId: number, data: ICreateContactData): Promise<Contact> {
    if (data.cpf) {
      const existingContact = await prisma.contact.findFirst({
        where: {
          userId,
          cpf: data.cpf,
        },
      })

      if (existingContact) {
        throw new Error('CPF já cadastrado para este usuário')
      }
    }

    try {
      return await prisma.contact.create({
        data: {
          userId,
          ...data,
        },
      })
    } catch (error) {
      const prismaError = error as PrismaLikeError

      if (prismaError?.code === 'P2002') {
        throw new Error('CPF já cadastrado para este usuário')
      }

      throw error
    }
  }

  async update(userId: number, contactId: number, data: IUpdateContactData): Promise<Contact> {
    const contact = await this.find(userId, contactId)

    if (data.cpf && data.cpf !== contact.cpf) {
      const existingContact = await prisma.contact.findFirst({
        where: {
          userId,
          cpf: data.cpf,
          id: { not: contactId },
        },
      })

      if (existingContact) {
        throw new Error('CPF já cadastrado para este usuário')
      }
    }

    return prisma.contact.update({
      where: { id: contactId },
      data,
    })
  }

  async delete(userId: number, contactId: number): Promise<void> {
    await this.find(userId, contactId)

    await prisma.contact.delete({
      where: { id: contactId },
    })
  }
}
