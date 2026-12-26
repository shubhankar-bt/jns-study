export const passwordHint = 'Use at least 8 characters, including an uppercase letter, a lowercase letter, a number and a special character.';
export function passwordError(p:string):string {if(new TextEncoder().encode(p).length>72)return 'Choose a shorter password.';return p.length>=8&&/[A-Z]/.test(p)&&/[a-z]/.test(p)&&/[0-9]/.test(p)&&/[^A-Za-z0-9\s]/.test(p)?'':passwordHint;}
