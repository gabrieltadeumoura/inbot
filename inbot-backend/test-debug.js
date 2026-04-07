const request = require('supertest')
const { createTestApp } = require('./dist/helpers/app')

async function test() {
  const app = await createTestApp()
  
  // Signup
  const signupResponse = await request(app.server)
    .post('/api/v1/auth/signup')
    .send({
      fullName: 'John Doe',
      email: 'john@example.com',
      password: 'password123',
      passwordConfirmation: 'password123',
    })
  
  console.log('Signup response:', JSON.stringify(signupResponse.body, null, 2))
  
  const authToken = signupResponse.body.data.token
  
  // Create contact
  const contactData = {
    name: 'Jane Smith',
    email: 'jane@example.com',
    cpf: '12345678909',
    phone: '11987654321',
    cep: '01310-100',
    street: 'Av Paulista',
    number: '1000',
    neighborhood: 'Bela Vista',
    city: 'São Paulo',
    state: 'SP',
  }
  
  const response = await request(app.server)
    .post('/api/v1/contacts')
    .set('Authorization', `Bearer ${authToken}`)
    .send(contactData)
  
  console.log('Create contact status:', response.status)
  console.log('Create contact response:', JSON.stringify(response.body, null, 2))
  
  await app.close()
}

test().catch(console.error)
