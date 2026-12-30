// Package Dev's marketplace entry point. Winc installs this program in
// .winc-bin beside the plugin source. Run the same Node entry as the direct ZIP.
package main

import (
	"fmt"
	"os"
	"os/exec"
	"path/filepath"
)

func main() {
	exe, err := os.Executable()
	if err != nil {
		fmt.Fprintln(os.Stderr, err)
		os.Exit(1)
	}
	root := filepath.Dir(filepath.Dir(exe))
	cmd := exec.Command("node", filepath.Join(root, "main.cjs"))
	cmd.Dir = root
	cmd.Stdin, cmd.Stdout, cmd.Stderr = os.Stdin, os.Stdout, os.Stderr
	if err := cmd.Run(); err != nil {
		fmt.Fprintln(os.Stderr, "Package Dev requires Node.js on PATH:", err)
		os.Exit(1)
	}
}
