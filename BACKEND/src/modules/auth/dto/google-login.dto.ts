import { IsJWT } from 'class-validator';

export class GoogleLoginDto {
    /** The `credential` that Google's button gives to the browser. */
    @IsJWT({ message: 'Token Google không hợp lệ' })
    idToken: string;
}
