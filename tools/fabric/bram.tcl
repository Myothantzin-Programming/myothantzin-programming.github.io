open_checkpoint /home/njason/Desktop/for-report-gpgpu/llm/build/hardware/vivado/gpgpu_system/gpgpu_system.runs/impl_1/design_1_wrapper_routed.dcp
set f [open /tmp/fabric/bram.csv w]
puts $f "type,gx,gy,used,cell"
foreach s [get_sites -filter {SITE_TYPE =~ RAMB* || SITE_TYPE =~ FIFO*}] {
  set t [get_tiles -of_objects $s]; set used [get_property IS_USED $s]; set cell ""
  if {$used} { set c [lindex [get_cells -quiet -of_objects $s] 0]; if {$c ne ""} { set cell [get_property NAME $c] } }
  puts $f "[get_property SITE_TYPE $s],[get_property GRID_POINT_X $t],[get_property GRID_POINT_Y $t],$used,$cell"
}
close $f
