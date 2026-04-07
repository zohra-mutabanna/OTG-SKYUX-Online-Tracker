import {
  Component
} from '@angular/core';

@Component({
  selector: 'app-nav',
  templateUrl: './app-nav.component.html',
  styleUrls: ['./app-nav.component.scss']
})
export class AppNavComponent {
  public nav = [
    {
      titleKey: 'app_nav_sign_in',
      path: '/'
    },
    {
      titleKey: 'app_nav_dashboard',
      path: '/about'
    }
  ];
}
