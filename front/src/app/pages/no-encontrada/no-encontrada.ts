import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Logo } from '../../components/logo/logo';

@Component({
  imports: [Logo, RouterLink],
  selector: 'app-no-encontrada',
  styleUrl: './no-encontrada.css',
  templateUrl: './no-encontrada.html',
})
export class NoEncontrada {}
