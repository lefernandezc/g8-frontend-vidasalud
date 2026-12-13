import { ApplicationConfig, provideBrowserGlobalErrorListeners, provideAppInitializer, inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { provideRouter } from '@angular/router';
import { routes } from './app.routes';
import { provideHttpClient, withInterceptorsFromDi, HTTP_INTERCEPTORS } from '@angular/common/http';
import { provideClientHydration, withEventReplay } from '@angular/platform-browser';
import { PublicClientApplication, InteractionType, IPublicClientApplication } from '@azure/msal-browser';
import {
  MsalService, MsalGuard, MsalInterceptor, MsalBroadcastService,
  MSAL_INSTANCE, MSAL_GUARD_CONFIG, MSAL_INTERCEPTOR_CONFIG,
  MsalGuardConfiguration, MsalInterceptorConfiguration
} from '@azure/msal-angular';

export function MSALInstanceFactory(): IPublicClientApplication {
  const origin = typeof window !== 'undefined' ? window.location.origin : 'http://localhost:4200';
  return new PublicClientApplication({
    auth: {
      clientId: 'e779fdc9-0f87-4ee3-b73b-6ab6ed88e58c',
      authority: 'https://login.microsoftonline.com/common',
      redirectUri: `${origin}/dashboard`
    },
    cache: { cacheLocation: 'localStorage' }
  });
}

export function MSALGuardConfigFactory(): MsalGuardConfiguration {
  return {
    interactionType: InteractionType.Redirect,
    authRequest: { scopes: ['user.read'] }
  };
}

export function MSALInterceptorConfigFactory(): MsalInterceptorConfiguration {
  return {
    interactionType: InteractionType.Redirect,
    protectedResourceMap: new Map([
      ['https://graph.microsoft.com/v1.0/me', ['user.read']],
    ])
  };
}

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    provideClientHydration(withEventReplay()),
    provideHttpClient(withInterceptorsFromDi()),
    { provide: MSAL_INSTANCE, useFactory: MSALInstanceFactory },
    { provide: MSAL_GUARD_CONFIG, useFactory: MSALGuardConfigFactory },
    { provide: MSAL_INTERCEPTOR_CONFIG, useFactory: MSALInterceptorConfigFactory },
    { provide: HTTP_INTERCEPTORS, useClass: MsalInterceptor, multi: true },
    MsalService,
    MsalGuard,
    MsalBroadcastService,
    provideAppInitializer(() => {
      const platformId = inject(PLATFORM_ID);
      const msalService = inject(MsalService);
      if (isPlatformBrowser(platformId)) {
        return msalService.instance.initialize();
      }
      return Promise.resolve();
    })
  ]
};