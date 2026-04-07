import { isValidCpf } from '../../../src/helpers/cpf-validator'

describe('CPF Validator', () => {
  describe('Valid CPFs', () => {
    it('should validate CPF with formatting', () => {
      expect(isValidCpf('111.444.777-35')).toBe(true)
    })

    it('should validate CPF without formatting', () => {
      expect(isValidCpf('11144477735')).toBe(true)
    })

    it('should validate another valid CPF', () => {
      expect(isValidCpf('123.456.789-09')).toBe(true)
    })
  })

  describe('Invalid CPFs', () => {
    it('should reject CPF with wrong length', () => {
      expect(isValidCpf('123456789')).toBe(false)
      expect(isValidCpf('123456789012')).toBe(false)
    })

    it('should reject CPF with all repeated digits', () => {
      expect(isValidCpf('11111111111')).toBe(false)
      expect(isValidCpf('00000000000')).toBe(false)
      expect(isValidCpf('99999999999')).toBe(false)
    })

    it('should reject CPF with invalid checksum', () => {
      expect(isValidCpf('12345678900')).toBe(false)
      expect(isValidCpf('11144477736')).toBe(false)
    })

    it('should reject empty string', () => {
      expect(isValidCpf('')).toBe(false)
    })

    it('should reject CPF with letters', () => {
      expect(isValidCpf('abc.def.ghi-jk')).toBe(false)
    })
  })
})
