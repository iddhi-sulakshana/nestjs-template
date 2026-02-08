import { Test, TestingModule } from '@nestjs/testing';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';

describe('AuthController', () => {
  let controller: AuthController;

  const mockAuthService = {
    signInEmail: vi.fn(),
    signUpEmail: vi.fn(),
    refreshToken: vi.fn(),
    validateUser: vi.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [
        {
          provide: AuthService,
          useValue: mockAuthService,
        },
      ],
    }).compile();

    controller = module.get<AuthController>(AuthController);
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('signInEmail', () => {
    it('should call authService.signInEmail with dto', async () => {
      const dto = { email: 'test@test.com', password: 'password' };
      const result = { status: 200, message: 'Success', data: {} };
      mockAuthService.signInEmail.mockResolvedValue(result);

      expect(await controller.signInEmail(dto)).toBe(result);
      expect(mockAuthService.signInEmail).toHaveBeenCalledWith(dto);
    });
  });

  describe('signUpEmail', () => {
    it('should call authService.signUpEmail with dto', async () => {
      const dto = {
        email: 'test@test.com',
        password: 'password123',
        name: 'Test User',
        userType: 'SUPER_ADMIN' as any,
      };
      const result = { status: 201, message: 'Created', data: {} };
      mockAuthService.signUpEmail.mockResolvedValue(result);

      expect(await controller.signUpEmail(dto)).toBe(result);
      expect(mockAuthService.signUpEmail).toHaveBeenCalledWith(dto);
    });
  });

  describe('refreshToken', () => {
    it('should call authService.refreshToken with dto', async () => {
      const dto = { refreshToken: 'some-token' };
      const result = { status: 200, message: 'Refreshed', data: 'Success' };
      mockAuthService.refreshToken.mockResolvedValue(result);

      expect(await controller.refreshToken(dto)).toBe(result);
      expect(mockAuthService.refreshToken).toHaveBeenCalledWith(dto);
    });
  });

  describe('validateUser', () => {
    it('should call authService.validateUser with user id', async () => {
      const user = { id: 1, userType: 'SUPER_ADMIN', userStatus: 'ACTIVE' };
      const result = { status: 200, message: 'Validated', data: {} };
      mockAuthService.validateUser.mockResolvedValue(result);

      expect(await controller.validateUser(user)).toBe(result);
      expect(mockAuthService.validateUser).toHaveBeenCalledWith(1);
    });
  });
});
