import { SetMetadata } from '@nestjs/common';

// Name of the metadata key used by the guard
export const IS_PUBLIC_KEY = 'isPublic';

// with @Public() on a route = this route does not require a token
export const Public = () => SetMetadata(IS_PUBLIC_KEY, true);
