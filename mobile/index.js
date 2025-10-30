// Entry point for Expo / Metro. Ensures the app is registered correctly.
// Using registerRootComponent from expo ensures compatibility with Expo Go and
// native builds.
import { registerRootComponent } from 'expo';
import App from './src/App';

registerRootComponent(App);
