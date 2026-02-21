using HelloApii.Models;
using HelloApii.Repositories;
using Microsoft.AspNetCore.Mvc;

namespace HelloApii.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class TasksController : ControllerBase
    {
        private readonly ITaskRepository _repository;

        public TasksController(ITaskRepository repository)
        {
            _repository = repository;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<TodoTask>>> GetTasks()
        {
            try
            {
                var tasks = await _repository.GetAllTasksAsync();
                return Ok(tasks);
            }
            catch (Exception)
            {
                return StatusCode(StatusCodes.Status500InternalServerError, "Error retrieving data from the database");
            }
        }

        [HttpGet("{id:int}")]
        public async Task<ActionResult<TodoTask>> GetTask(int id)
        {
            try
            {
                var task = await _repository.GetTaskByIdAsync(id);
                if (task == null)
                {
                    return NotFound();
                }
                return Ok(task);
            }
            catch (Exception)
            {
                return StatusCode(StatusCodes.Status500InternalServerError, "Error retrieving data from the database");
            }
        }

        [HttpPost]
        public async Task<ActionResult<TodoTask>> CreateTask(TodoTask task)
        {
            try
            {
                if (task == null)
                {
                    return BadRequest();
                }

                var createdTask = await _repository.CreateTaskAsync(task);
                return CreatedAtAction(nameof(GetTask), new { id = createdTask.Id }, createdTask);
            }
            catch (Exception)
            {
                return StatusCode(StatusCodes.Status500InternalServerError, "Error creating new task record");
            }
        }

        [HttpPut("{id:int}")]
        public async Task<IActionResult> UpdateTask(int id, TodoTask task)
        {
            try
            {
                if (id != task.Id)
                {
                    return BadRequest("Task ID mismatch");
                }

                var taskToUpdate = await _repository.GetTaskByIdAsync(id);
                if (taskToUpdate == null)
                {
                    return NotFound($"Task with Id = {id} not found");
                }

                await _repository.UpdateTaskAsync(task);
                return NoContent();
            }
            catch (Exception)
            {
                return StatusCode(StatusCodes.Status500InternalServerError, "Error updating data");
            }
        }

        [HttpDelete("{id:int}")]
        public async Task<IActionResult> DeleteTask(int id)
        {
            try
            {
                var taskToDelete = await _repository.GetTaskByIdAsync(id);
                if (taskToDelete == null)
                {
                    return NotFound($"Task with Id = {id} not found");
                }

                await _repository.DeleteTaskAsync(id);
                return NoContent();
            }
            catch (Exception)
            {
                return StatusCode(StatusCodes.Status500InternalServerError, "Error deleting data");
            }
        }
    }
}
