import { ViewportScroller } from '@angular/common';
import { Component } from '@angular/core';

@Component({
  selector: 'app-navbar',
  templateUrl: './navbar.component.html',
  styleUrls: ['./navbar.component.scss']
})
export class NavbarComponent {

  constructor(
    public viewPortScroller:ViewportScroller,
    ){}

  scrollToElement(elementID:string){
      this.viewPortScroller.scrollToAnchor(elementID);
  }

}
