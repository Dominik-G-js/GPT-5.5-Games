import { InputState } from './types';

const initialInput = (): InputState => ({
  up: false,
  down: false,
  left: false,
  right: false,
  sprint: false,
  interact: false,
  flashlight: false,
  dodge: false,
  pause: false
});

export class InputController {
  private state = initialInput();
  private pressedThisFrame = new Set<string>();
  private readonly onKeyDown = (event: KeyboardEvent) => {
    const key = event.key.toLowerCase();
    if (['w', 'a', 's', 'd', ' ', 'shift', 'e', 'f', 'escape'].includes(key)) {
      event.preventDefault();
    }
    if (!event.repeat) {
      this.pressedThisFrame.add(key);
    }
    this.setHeld(key, true);
  };
  private readonly onKeyUp = (event: KeyboardEvent) => {
    this.setHeld(event.key.toLowerCase(), false);
  };

  mount() {
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
  }

  unmount() {
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
  }

  snapshot(): InputState {
    this.state.interact = this.pressedThisFrame.has('e');
    this.state.flashlight = this.pressedThisFrame.has('f');
    this.state.dodge = this.pressedThisFrame.has(' ');
    this.state.pause = this.pressedThisFrame.has('escape');
    this.pressedThisFrame.clear();
    return { ...this.state };
  }

  resetTransient() {
    this.state.interact = false;
    this.state.flashlight = false;
    this.state.dodge = false;
    this.state.pause = false;
    this.pressedThisFrame.clear();
  }

  private setHeld(key: string, held: boolean) {
    if (key === 'w' || key === 'arrowup') this.state.up = held;
    if (key === 's' || key === 'arrowdown') this.state.down = held;
    if (key === 'a' || key === 'arrowleft') this.state.left = held;
    if (key === 'd' || key === 'arrowright') this.state.right = held;
    if (key === 'shift') this.state.sprint = held;
  }
}
