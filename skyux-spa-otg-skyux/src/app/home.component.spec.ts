import {
  TestBed
} from '@angular/core/testing';

import {
  SkyAppTestModule
} from '@skyux-sdk/builder/runtime/testing/browser';

import {
  expect
} from '@skyux-sdk/testing';

// Component we're going to test
import {
  HomeComponent
} from './home.component';

describe('Home component', () => {

  /**
   * This configureTestingModule function imports SkyAppTestModule, which brings in all of
   * the SKY UX modules and components in your application for testing convenience. If this has
   * an adverse effect on your test performance, you can individually bring in each of your app
   * components and the SKY UX modules that those components rely upon.
   */
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [
        SkyAppTestModule
      ]
    });
  });

  it('should render login heading', () => {
    const fixture = TestBed.createComponent(HomeComponent);
    fixture.detectChanges();

    const headingEl = fixture.nativeElement.querySelector('h1');

    expect(headingEl).toBeVisible();
    expect(headingEl).toHaveText('OTG Onboarding Tracker');
  });

});
