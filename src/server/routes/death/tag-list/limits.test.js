import { MAX_ANIMALS } from './limits.js'

describe('MAX_ANIMALS', () => {
  test('allows 50 animals in a report, the CTS batch ceiling', () => {
    // Arrange
    // Act
    // Assert
    expect(MAX_ANIMALS).toBe(50)
  })
})
